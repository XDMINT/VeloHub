package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.accommodation.AccommodationCreateRequest
import privat.velohub.dto.accommodation.AccommodationResponse
import privat.velohub.dto.accommodation.AccommodationUpdateRequest
import privat.velohub.exception.InvalidOperationException
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.AccommodationMapper
import privat.velohub.mapper.GeometryMapper
import privat.velohub.repository.AccommodationRepository
import privat.velohub.repository.BaseCampRepository
import privat.velohub.security.CurrentUserProvider
import java.util.*

@Service
@Transactional
class AccommodationService(
    private val accommodationRepository: AccommodationRepository,
    private val baseCampRepository: BaseCampRepository,
    private val currentUserProvider: CurrentUserProvider
) {

    @Transactional(readOnly = true)
    fun getAllByBaseCampId(baseCampId: UUID): List<AccommodationResponse> =
        accommodationRepository.findByBaseCampIdAndBaseCampTripOwnerIdOrderByCheckInDateAsc(
            baseCampId,
            currentUserProvider.getUserIdOrThrow()
        )
            .map(AccommodationMapper::toResponse)

    @Transactional(readOnly = true)
    fun getById(accommodationId: UUID): AccommodationResponse {
        val accommodation = findOrThrow(accommodationId)
        return AccommodationMapper.toResponse(accommodation)
    }

    fun create(baseCampId: UUID, request: AccommodationCreateRequest): AccommodationResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val baseCamp = baseCampRepository.findByIdAndTripOwnerId(baseCampId, ownerId)
            ?: throw ResourceNotFoundException("BaseCamp mit ID $baseCampId nicht gefunden")

        validateDates(
            checkIn = request.checkInDate,
            checkOut = request.checkOutDate,
            campArrival = baseCamp.arrivalDate,
            campDeparture = baseCamp.departureDate
        )

        val accommodation = AccommodationMapper.toEntity(request, baseCamp)
        return AccommodationMapper.toResponse(accommodationRepository.save(accommodation))
    }

    fun update(accommodationId: UUID, request: AccommodationUpdateRequest): AccommodationResponse {
        val accommodation = findOrThrow(accommodationId)

        validateDates(
            checkIn = request.checkInDate,
            checkOut = request.checkOutDate,
            campArrival = accommodation.baseCamp.arrivalDate,
            campDeparture = accommodation.baseCamp.departureDate
        )

        accommodation.name = request.name
        accommodation.location = GeometryMapper.toPoint(request.location)
        accommodation.bookingUrl = request.bookingUrl
        accommodation.checkInDate = request.checkInDate
        accommodation.checkOutDate = request.checkOutDate

        return AccommodationMapper.toResponse(accommodationRepository.save(accommodation))
    }

    fun delete(accommodationId: UUID) {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        if (!accommodationRepository.existsByIdAndBaseCampTripOwnerId(accommodationId, ownerId)) {
            throw ResourceNotFoundException("Unterkunft mit ID $accommodationId nicht gefunden")
        }
        accommodationRepository.deleteById(accommodationId)
    }

    private fun findOrThrow(id: UUID) =
        accommodationRepository.findByIdAndBaseCampTripOwnerId(id, currentUserProvider.getUserIdOrThrow())
            ?: throw ResourceNotFoundException("Unterkunft mit ID $id nicht gefunden")

    private fun validateDates(
        checkIn: java.time.LocalDate,
        checkOut: java.time.LocalDate,
        campArrival: java.time.LocalDate,
        campDeparture: java.time.LocalDate
    ) {
        if (!checkOut.isAfter(checkIn)) {
            throw InvalidOperationException("Check-out muss nach Check-in liegen")
        }
        if (checkIn.isBefore(campArrival)) {
            throw InvalidOperationException(
                "Check-in ($checkIn) darf nicht vor Ankunft im BaseCamp ($campArrival) liegen"
            )
        }
        if (checkOut.isAfter(campDeparture)) {
            throw InvalidOperationException(
                "Check-out ($checkOut) darf nicht nach Abreise aus BaseCamp ($campDeparture) liegen"
            )
        }
    }
}

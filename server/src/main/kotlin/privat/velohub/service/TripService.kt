package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.trip.TripCreateRequest
import privat.velohub.dto.trip.TripResponse
import privat.velohub.dto.trip.TripUpdateRequest
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.TripMapper
import privat.velohub.repository.TransferRepository
import privat.velohub.repository.TripRepository
import privat.velohub.security.CurrentUserProvider
import java.util.*

@Service
@Transactional
class TripService(
    private val tripRepository: TripRepository,
    private val transferRepository: TransferRepository,
    private val currentUserProvider: CurrentUserProvider
) {

    @Transactional(readOnly = true)
    fun getAll(): List<TripResponse> =
        tripRepository.findAllByOwnerIdOrderByCreatedAtDesc(currentUserProvider.getUserIdOrThrow())
            .map(TripMapper::toResponse)

    @Transactional(readOnly = true)
    fun getById(id: UUID): TripResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val trip = tripRepository.findByIdAndOwnerId(id, ownerId)
            ?: throw ResourceNotFoundException("Trip mit ID $id nicht gefunden")
        return TripMapper.toResponse(trip)
    }

    fun create(request: TripCreateRequest): TripResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val trip = TripMapper.toEntity(request, ownerId)
        val saved = tripRepository.save(trip)
        return TripMapper.toResponse(saved)
    }

    fun update(id: UUID, request: TripUpdateRequest): TripResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val trip = tripRepository.findByIdAndOwnerId(id, ownerId)
            ?: throw ResourceNotFoundException("Trip mit ID $id nicht gefunden")

        trip.name = request.name
        trip.description = request.description

        val saved = tripRepository.save(trip)
        return TripMapper.toResponse(saved)
    }

    fun delete(id: UUID) {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val trip = tripRepository.findByIdAndOwnerId(id, ownerId)
            ?: throw ResourceNotFoundException("Trip mit ID $id nicht gefunden")

        // Transfers zuerst entfernen: verhindert FK-Null-Updates auf from_camp_id/to_camp_id
        // beim anschließenden Entfernen der BaseCamps.
        transferRepository.deleteByTripIdAndTripOwnerId(id, ownerId)

        // Entität löschen, damit Cascades für BaseCamps/Accommodations/Routes greifen.
        tripRepository.delete(trip)
    }
}


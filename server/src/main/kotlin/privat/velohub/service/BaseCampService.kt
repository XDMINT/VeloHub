package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.basecamp.BaseCampCreateRequest
import privat.velohub.dto.basecamp.BaseCampResponse
import privat.velohub.dto.basecamp.BaseCampStatsResponse
import privat.velohub.dto.basecamp.BaseCampUpdateRequest
import privat.velohub.entity.BaseCamp
import privat.velohub.exception.InvalidOperationException
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.BaseCampMapper
import privat.velohub.mapper.GeometryMapper
import privat.velohub.repository.BaseCampRepository
import privat.velohub.repository.CyclingRouteRepository
import privat.velohub.repository.TripRepository
import java.util.*

@Service
@Transactional
class BaseCampService(
    private val baseCampRepository: BaseCampRepository,
    private val tripRepository: TripRepository,
    private val cyclingRouteRepository: CyclingRouteRepository
) {

    @Transactional(readOnly = true)
    fun getAllByTripId(tripId: UUID): List<BaseCampResponse> =
        baseCampRepository.findByTripIdOrderByOrderIndexAsc(tripId)
            .map(BaseCampMapper::toResponse)

    @Transactional(readOnly = true)
    fun getById(baseCampId: UUID): BaseCampResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)
        return BaseCampMapper.toResponse(baseCamp)
    }

    fun create(tripId: UUID, request: BaseCampCreateRequest): BaseCampResponse {
        val trip = tripRepository.findById(tripId)
            .orElseThrow { ResourceNotFoundException("Trip mit ID $tripId nicht gefunden") }

        validateDates(request.arrivalDate, request.departureDate)

        val orderIndex = request.orderIndex ?: baseCampRepository.countByTripId(tripId)
        val baseCamp = BaseCampMapper.toEntity(request, trip, orderIndex)
        val saved = baseCampRepository.save(baseCamp)
        return BaseCampMapper.toResponse(saved)
    }

    fun update(baseCampId: UUID, request: BaseCampUpdateRequest): BaseCampResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)

        validateDates(request.arrivalDate, request.departureDate)

        baseCamp.name = request.name
        baseCamp.location = GeometryMapper.toPoint(request.location)
        baseCamp.arrivalDate = request.arrivalDate
        baseCamp.departureDate = request.departureDate
        baseCamp.orderIndex = request.orderIndex

        val saved = baseCampRepository.save(baseCamp)
        return BaseCampMapper.toResponse(saved)
    }

    fun delete(baseCampId: UUID) {
        if (!baseCampRepository.existsById(baseCampId)) {
            throw ResourceNotFoundException("BaseCamp mit ID $baseCampId nicht gefunden")
        }
        baseCampRepository.deleteById(baseCampId)
    }

    @Transactional(readOnly = true)
    fun getStats(baseCampId: UUID): BaseCampStatsResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)
        val routes = cyclingRouteRepository.findByBaseCampId(baseCampId)

        return BaseCampStatsResponse(
            baseCampId = baseCampId,
            baseCampName = baseCamp.name,
            routeCount = routes.size,
            totalDistanceMeters = routes.sumOf { it.distanceMeters },
            totalElevationGain = routes.sumOf { it.elevationGain },
            longestRouteMeters = routes.maxOfOrNull { it.distanceMeters },
            maxElevationGain = routes.maxOfOrNull { it.elevationGain }
        )
    }

    private fun findBaseCampOrThrow(id: UUID): BaseCamp =        baseCampRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("BaseCamp mit ID $id nicht gefunden") }

    private fun validateDates(arrival: java.time.LocalDate, departure: java.time.LocalDate) {
        if (!departure.isAfter(arrival)) {
            throw InvalidOperationException("Abreisedatum muss nach dem Ankunftsdatum liegen")
        }
    }
}


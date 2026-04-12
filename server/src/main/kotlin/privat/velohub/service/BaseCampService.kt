package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.basecamp.BaseCampCreateRequest
import privat.velohub.dto.basecamp.BaseCampReorderItem
import privat.velohub.dto.basecamp.BaseCampResponse
import privat.velohub.dto.basecamp.BaseCampStatsResponse
import privat.velohub.dto.basecamp.BaseCampUpdateRequest
import privat.velohub.dto.basecamp.RestDayReorderItem
import privat.velohub.entity.BaseCamp
import privat.velohub.entity.RestDayEntry
import privat.velohub.exception.InvalidOperationException
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.BaseCampMapper
import privat.velohub.mapper.GeometryMapper
import privat.velohub.repository.BaseCampRepository
import privat.velohub.repository.CyclingRouteRepository
import privat.velohub.repository.TransferRepository
import privat.velohub.repository.TripRepository
import java.util.*

@Service
@Transactional
class BaseCampService(
    private val baseCampRepository: BaseCampRepository,
    private val tripRepository: TripRepository,
    private val cyclingRouteRepository: CyclingRouteRepository,
    private val transferRepository: TransferRepository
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

    fun addRestDay(baseCampId: UUID, date: java.time.LocalDate): BaseCampResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)
        if (date.isBefore(baseCamp.arrivalDate) || !date.isBefore(baseCamp.departureDate)) {
            throw InvalidOperationException(
                "Ruhetag ($date) muss im Aufenthaltszeitraum des BaseCamps liegen " +
                "(${baseCamp.arrivalDate} bis ${baseCamp.departureDate.minusDays(1)})"
            )
        }
        if (baseCamp.restDays.any { it.date == date }) return BaseCampMapper.toResponse(baseCamp)

        // Ans Ende der aktuellen Plan-Items setzen
        val maxRouteOrder = cyclingRouteRepository
            .findByBaseCampIdOrderByOrderIndexAsc(baseCampId).lastOrNull()?.orderIndex ?: -1
        val maxRestOrder = baseCamp.restDays.maxOfOrNull { it.orderIndex } ?: -1
        val nextOrder = maxOf(maxRouteOrder, maxRestOrder) + 1

        baseCamp.restDays.add(RestDayEntry(date = date, orderIndex = nextOrder))
        return BaseCampMapper.toResponse(baseCampRepository.save(baseCamp))
    }

    fun removeRestDay(baseCampId: UUID, date: java.time.LocalDate): BaseCampResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)
        baseCamp.restDays.removeIf { it.date == date }
        return BaseCampMapper.toResponse(baseCampRepository.save(baseCamp))
    }

    fun reorderRestDays(baseCampId: UUID, items: List<RestDayReorderItem>) {
        val baseCamp = findBaseCampOrThrow(baseCampId)
        items.forEach { item ->
            baseCamp.restDays.find { it.date == item.date }?.orderIndex = item.orderIndex
        }
        baseCampRepository.save(baseCamp)
    }

    fun reorderBaseCamps(tripId: UUID, items: List<BaseCampReorderItem>) {
        items.forEach { item ->
            baseCampRepository.findById(item.id).ifPresent { camp ->
                if (camp.trip.id == tripId) camp.orderIndex = item.orderIndex
            }
        }
    }

    fun delete(baseCampId: UUID) {
        if (!baseCampRepository.existsById(baseCampId)) {
            throw ResourceNotFoundException("BaseCamp mit ID $baseCampId nicht gefunden")
        }
        // Zuerst alle Transfers löschen, die dieses BaseCamp referenzieren
        transferRepository.deleteByFromCampIdOrToCampId(baseCampId, baseCampId)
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


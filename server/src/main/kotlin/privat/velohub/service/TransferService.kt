package privat.velohub.service

import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.transfer.TransferCreateRequest
import privat.velohub.dto.transfer.TransferResponse
import privat.velohub.dto.transfer.TransferUpdateRequest
import privat.velohub.exception.InvalidOperationException
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.GeometryMapper
import privat.velohub.mapper.TransferMapper
import privat.velohub.repository.BaseCampRepository
import privat.velohub.repository.TransferRepository
import privat.velohub.repository.TripRepository
import privat.velohub.security.CurrentUserProvider
import java.time.LocalDate
import java.util.*

@Service
@Transactional
class TransferService(
    private val transferRepository: TransferRepository,
    private val tripRepository: TripRepository,
    private val baseCampRepository: BaseCampRepository,
    private val routingService: RoutingService,
    private val currentUserProvider: CurrentUserProvider
) {
    private val log = LoggerFactory.getLogger(TransferService::class.java)

    @Transactional(readOnly = true)
    fun getAllByTripId(tripId: UUID): List<TransferResponse> =
        transferRepository.findByTripIdAndTripOwnerIdOrderByFromCampOrderIndexAsc(tripId, currentUserProvider.getUserIdOrThrow())
            .map(TransferMapper::toResponse)

    @Transactional(readOnly = true)
    fun getById(transferId: UUID): TransferResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val transfer = transferRepository.findByIdAndTripOwnerId(transferId, ownerId)
            ?: throw ResourceNotFoundException("Transfer mit ID $transferId nicht gefunden")
        return TransferMapper.toResponse(transfer)
    }

    fun create(tripId: UUID, request: TransferCreateRequest): TransferResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val trip = tripRepository.findByIdAndOwnerId(tripId, ownerId)
            ?: throw ResourceNotFoundException("Trip mit ID $tripId nicht gefunden")

        val fromCamp = baseCampRepository.findByIdAndTripOwnerId(request.fromCampId, ownerId)
            ?: throw ResourceNotFoundException("BaseCamp (from) mit ID ${request.fromCampId} nicht gefunden")

        val toCamp = baseCampRepository.findByIdAndTripOwnerId(request.toCampId, ownerId)
            ?: throw ResourceNotFoundException("BaseCamp (to) mit ID ${request.toCampId} nicht gefunden")

        // Validierung: Beide Camps müssen zum selben Trip gehören
        if (fromCamp.trip.id != tripId || toCamp.trip.id != tripId) {
            throw InvalidOperationException("Beide BaseCamps müssen zum Trip $tripId gehören")
        }

        // Validierung: fromCamp muss vor toCamp in der Reihenfolge stehen
        if (fromCamp.orderIndex >= toCamp.orderIndex) {
            throw InvalidOperationException(
                "fromCamp (orderIndex=${fromCamp.orderIndex}) muss vor toCamp (orderIndex=${toCamp.orderIndex}) liegen"
            )
        }

        // Validierung: scheduledDate muss im Aufenthaltszeitraum des Abfahrt-Camps liegen
        request.scheduledDate?.let {
            validateTransferDate(it, fromCamp.arrivalDate, fromCamp.departureDate)
        }

        // Auto-Routing: Berechne Route wenn Felder nicht manuell angegeben
        val needsRouting = request.distanceKm == null || request.durationMinutes == null || request.routeGeom == null
        val routeResult = if (needsRouting) {
            log.info("Berechne Auto-Route für Transfer '{}' → '{}'", fromCamp.name, toCamp.name)
            routingService.calculateRoute(fromCamp.location, toCamp.location)
        } else null

        val transfer = TransferMapper.toEntity(request, trip, fromCamp, toCamp, routeResult)
        val saved = transferRepository.save(transfer)
        return TransferMapper.toResponse(saved)
    }

    fun update(transferId: UUID, request: TransferUpdateRequest): TransferResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val transfer = transferRepository.findByIdAndTripOwnerId(transferId, ownerId)
            ?: throw ResourceNotFoundException("Transfer mit ID $transferId nicht gefunden")

        // Validierung: scheduledDate muss im Aufenthaltszeitraum des Abfahrt-Camps liegen
        request.scheduledDate?.let {
            validateTransferDate(it, transfer.fromCamp.arrivalDate, transfer.fromCamp.departureDate)
        }

        transfer.distanceKm = request.distanceKm
        transfer.durationMinutes = request.durationMinutes
        transfer.routeGeom = request.routeGeom?.let { GeometryMapper.toLineString(it) }
        transfer.scheduledDate = request.scheduledDate

        val saved = transferRepository.save(transfer)
        return TransferMapper.toResponse(saved)
    }

    /**
     * Berechnet die Route eines bestehenden Transfers neu via Routing-API.
     */
    fun recalculateRoute(transferId: UUID): TransferResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val transfer = transferRepository.findByIdAndTripOwnerId(transferId, ownerId)
            ?: throw ResourceNotFoundException("Transfer mit ID $transferId nicht gefunden")

        log.info("Neuberechnung der Route für Transfer '{}'", transferId)
        val routeResult = routingService.calculateRoute(transfer.fromCamp.location, transfer.toCamp.location)

        transfer.distanceKm = routeResult.distanceKm
        transfer.durationMinutes = routeResult.durationMinutes
        transfer.routeGeom = routeResult.geometry

        val saved = transferRepository.save(transfer)
        return TransferMapper.toResponse(saved)
    }

    fun delete(transferId: UUID) {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        if (!transferRepository.existsByIdAndTripOwnerId(transferId, ownerId)) {
            throw ResourceNotFoundException("Transfer mit ID $transferId nicht gefunden")
        }
        transferRepository.deleteById(transferId)
    }

    /**
     * Validiert, dass das Transfer-Datum innerhalb des Aufenthaltszeitraums
     * des Abfahrt-Camps liegt (arrivalDate bis departureDate inkl.).
     */
    private fun validateTransferDate(date: LocalDate, campArrival: LocalDate, campDeparture: LocalDate) {
        if (date.isBefore(campArrival) || date.isAfter(campDeparture)) {
            throw InvalidOperationException(
                "Transfer-Datum ($date) muss im Zeitraum des Abfahrt-Camps liegen ($campArrival bis $campDeparture)"
            )
        }
    }
}

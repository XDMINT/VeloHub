package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.trip.TripStatsResponse
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.repository.BaseCampRepository
import privat.velohub.repository.CyclingRouteRepository
import privat.velohub.repository.TransferRepository
import privat.velohub.repository.TripRepository
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import java.util.*

/**
 * Read-only Service für aggregierte Trip-Statistiken.
 *
 * Separater Service (nicht in TripService), um SoC zu wahren:
 * TripService = CRUD, TripStatsService = Statistik-Aggregation.
 */
@Service
@Transactional(readOnly = true)
class TripStatsService(
    private val tripRepository: TripRepository,
    private val baseCampRepository: BaseCampRepository,
    private val cyclingRouteRepository: CyclingRouteRepository,
    private val transferRepository: TransferRepository
) {

    /**
     * Berechnet Trip-weite Statistiken aus allen zugehörigen Entitäten.
     *
     * Tagestypen-Algorithmus:
     * 1. Gesamtzeitraum (startDate → endDate) in Einzeltage aufteilen
     * 2. Für jeden Tag prüfen: gibt es geplante Routen (scheduledDate)?
     * 3. Für jeden Tag prüfen: gibt es einen Transfer (scheduledDate oder Fallback departureDate-1)?
     * 4. Übrig bleiben Rest Days
     */
    fun getStats(tripId: UUID): TripStatsResponse {
        val trip = tripRepository.findById(tripId)
            .orElseThrow { ResourceNotFoundException("Trip mit ID $tripId nicht gefunden") }

        val baseCamps = baseCampRepository.findByTripIdOrderByOrderIndexAsc(tripId)
        val allRoutes = cyclingRouteRepository.findByBaseCampTripId(tripId)
        val allTransfers = transferRepository.findByTripId(tripId)

        // --- Zeitraum ---
        val startDate = baseCamps.minOfOrNull { it.arrivalDate }
        val endDate = baseCamps.maxOfOrNull { it.departureDate }
        val totalDays = if (startDate != null && endDate != null) {
            ChronoUnit.DAYS.between(startDate, endDate).toInt()
        } else 0

        // --- Rad-Statistiken ---
        val totalCyclingDistanceMeters = allRoutes.sumOf { it.distanceMeters }
        val totalCyclingElevationGain = allRoutes.sumOf { it.elevationGain }
        val longestRouteMeters = allRoutes.maxOfOrNull { it.distanceMeters }
        val maxElevationGainRoute = allRoutes.maxOfOrNull { it.elevationGain }

        // --- Auto-Statistiken ---
        val totalCarDistanceKm = allTransfers.sumOf { it.distanceKm }
        val totalCarDurationMinutes = allTransfers.sumOf { it.durationMinutes }

        // --- Tagestypen berechnen ---
        val cyclingDates = mutableSetOf<LocalDate>()
        val transferDates = mutableSetOf<LocalDate>()

        // Cycling Days: Tage mit mindestens einer geplanten Route
        allRoutes.filter { it.scheduledDate != null }
            .forEach { cyclingDates.add(it.scheduledDate!!) }

        // Transfer Days: Datum des Transfers (explizit oder Fallback)
        allTransfers.forEach { transfer ->
            val transferDate = transfer.scheduledDate
                ?: transfer.fromCamp.departureDate.minusDays(1)
            transferDates.add(transferDate)
        }

        val cyclingDays = cyclingDates.size
        val transferDays = transferDates.minus(cyclingDates).size // Nur reine Transfer-Tage
        val restDays = (totalDays - cyclingDays - transferDays).coerceAtLeast(0)

        val avgCyclingDistancePerDay = if (cyclingDays > 0) {
            totalCyclingDistanceMeters / cyclingDays
        } else null

        return TripStatsResponse(
            tripId = tripId,
            tripName = trip.name,
            startDate = startDate,
            endDate = endDate,
            totalDays = totalDays,
            cyclingDays = cyclingDays,
            restDays = restDays,
            transferDays = transferDays,
            totalCyclingRoutes = allRoutes.size,
            totalCyclingDistanceMeters = totalCyclingDistanceMeters,
            totalCyclingElevationGain = totalCyclingElevationGain,
            avgCyclingDistancePerDayMeters = avgCyclingDistancePerDay,
            longestRouteMeters = longestRouteMeters,
            maxElevationGainRoute = maxElevationGainRoute,
            totalTransfers = allTransfers.size,
            totalCarDistanceKm = totalCarDistanceKm,
            totalCarDurationMinutes = totalCarDurationMinutes,
            totalBaseCamps = baseCamps.size
        )
    }
}


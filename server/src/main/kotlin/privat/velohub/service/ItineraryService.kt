package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.itinerary.*
import privat.velohub.entity.Accommodation
import privat.velohub.entity.BaseCamp
import privat.velohub.entity.Transfer
import privat.velohub.exception.InvalidOperationException
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.GeometryMapper
import privat.velohub.repository.AccommodationRepository
import privat.velohub.repository.BaseCampRepository
import privat.velohub.repository.CyclingRouteRepository
import privat.velohub.repository.TransferRepository
import privat.velohub.repository.TripRepository
import privat.velohub.security.CurrentUserProvider
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import java.util.*

/**
 * Read-only Service, der aus den vorhandenen Daten einen chronologischen Reiseplan berechnet.
 *
 * Dieser Service besitzt keine eigene Entity – er aggregiert Trip, BaseCamp,
 * Accommodation, CyclingRoute und Transfer zu einer Tag-für-Tag-Übersicht.
 */
@Service
@Transactional(readOnly = true)
class ItineraryService(
    private val tripRepository: TripRepository,
    private val baseCampRepository: BaseCampRepository,
    private val accommodationRepository: AccommodationRepository,
    private val cyclingRouteRepository: CyclingRouteRepository,
    private val transferRepository: TransferRepository,
    private val currentUserProvider: CurrentUserProvider
) {

    /**
     * Erstellt einen vollständigen Reiseplan für den gegebenen Trip.
     *
     * Algorithmus:
     * 1. BaseCamps nach orderIndex sortiert laden
     * 2. Transfers als Map (fromCampId → Transfer) indexieren
     * 3. Für jedes BaseCamp: jeden Tag (arrivalDate bis departureDate - 1) durchlaufen
     * 4. Pro Tag: scheduledDate-gebundene Routen einfügen, Transfers am richtigen Tag platzieren
     *    - Transfer-Abfahrt: am scheduledDate des Transfers (oder Fallback: letzter Aufenthaltstag)
     *    - Transfer-Ankunft: am Ankunftstag des Ziel-Camps
     * 5. Tage ohne geplante Aktivität als REST_DAY markieren
     */
    fun generateItinerary(tripId: UUID): ItineraryResponse {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val trip = tripRepository.findByIdAndOwnerId(tripId, ownerId)
            ?: throw ResourceNotFoundException("Trip mit ID $tripId nicht gefunden")

        val baseCamps = baseCampRepository.findByTripIdAndTripOwnerIdOrderByOrderIndexAsc(tripId, ownerId)
        if (baseCamps.isEmpty()) {
            throw InvalidOperationException("Trip hat keine BaseCamps – Reiseplan kann nicht erstellt werden")
        }

        // Transfers indexieren: fromCampId → Transfer
        val transfers = transferRepository.findByTripIdAndTripOwnerIdOrderByFromCampOrderIndexAsc(tripId, ownerId)
        val transferByFromCamp: Map<UUID, Transfer> = transfers.associateBy { it.fromCamp.id!! }

        val startDate = baseCamps.first().arrivalDate
        val endDate = baseCamps.last().departureDate
        val totalDays = ChronoUnit.DAYS.between(startDate, endDate).toInt()

        val days = mutableListOf<ItineraryDayResponse>()
        var dayNumber = 1

        for ((campIndex, camp) in baseCamps.withIndex()) {
            // Alle Routen dieses BaseCamps, sortiert nach orderIndex
            val allRoutes = cyclingRouteRepository
                .findByBaseCampIdAndBaseCampTripOwnerIdOrderByOrderIndexAsc(camp.id!!, ownerId)
            val inferredRouteDates = assignMissingRouteDates(camp, allRoutes)

            // Alle Accommodations dieses BaseCamps
            val allAccommodations = accommodationRepository
                .findByBaseCampIdAndBaseCampTripOwnerIdOrderByCheckInDateAsc(camp.id!!, ownerId)

            // Transfer zum nächsten Camp (wenn vorhanden)
            val outgoingTransfer = transferByFromCamp[camp.id]

            // Transfer vom vorherigen Camp (wenn vorhanden)
            val incomingTransfer = if (campIndex > 0) {
                transferByFromCamp[baseCamps[campIndex - 1].id]
            } else null

            // Abfahrts-Datum des ausgehenden Transfers bestimmen
            val departureDate = outgoingTransfer?.let {
                it.scheduledDate ?: camp.departureDate.minusDays(1)
            }

            // Aufenthaltszeitraum: arrivalDate (inklusive) bis departureDate (exklusive)
            val stayDays = generateDateRange(camp.arrivalDate, camp.departureDate)

            for ((dayInCamp, date) in stayDays.withIndex()) {
                val entries = mutableListOf<ItineraryEntryResponse>()
                var entryOrder = 0

                // Ankunftstag: Transfer-Ankunft am Anfang des Tages
                if (dayInCamp == 0 && incomingTransfer != null) {
                    entries.add(
                        ItineraryEntryResponse(
                            type = ItineraryEntryType.TRANSFER_ARRIVAL,
                            orderIndex = entryOrder++,
                            cycling = null,
                            transfer = toTransferSummary(incomingTransfer)
                        )
                    )
                }

                // Routen für diesen Tag (scheduledDate + Legacy-Fallback ohne Datum)
                val scheduledRoutes = allRoutes.filter {
                    val effectiveDate = it.scheduledDate ?: inferredRouteDates[it.id]
                    effectiveDate == date
                }

                for (route in scheduledRoutes) {
                    entries.add(
                        ItineraryEntryResponse(
                            type = ItineraryEntryType.CYCLING,
                            orderIndex = entryOrder++,
                            cycling = CyclingRouteSummary(
                                routeId = route.id!!,
                                name = route.name,
                                distanceMeters = route.distanceMeters,
                                elevationGain = route.elevationGain
                            ),
                            transfer = null
                        )
                    )
                }

                // Transfer-Abfahrt am geplanten Tag (scheduledDate oder Fallback)
                if (outgoingTransfer != null && date == departureDate) {
                    entries.add(
                        ItineraryEntryResponse(
                            type = ItineraryEntryType.TRANSFER_DEPARTURE,
                            orderIndex = entryOrder,
                            cycling = null,
                            transfer = toTransferSummary(outgoingTransfer)
                        )
                    )
                }

                // Kein Entry? → REST_DAY
                if (entries.isEmpty()) {
                    entries.add(
                        ItineraryEntryResponse(
                            type = ItineraryEntryType.REST_DAY,
                            orderIndex = 0,
                            cycling = null,
                            transfer = null
                        )
                    )
                }

                // Unterkunft für diese Nacht ermitteln
                val accommodation = findAccommodationForDate(allAccommodations, date)

                days.add(
                    ItineraryDayResponse(
                        date = date,
                        dayNumber = dayNumber++,
                        baseCampId = camp.id!!,
                        baseCampName = camp.name,
                        accommodation = accommodation,
                        entries = entries
                    )
                )
            }
        }

        return ItineraryResponse(
            tripId = tripId,
            tripName = trip.name,
            startDate = startDate,
            endDate = endDate,
            totalDays = totalDays,
            days = days
        )
    }

    /**
     * Generiert eine Sequenz von Tagen: [start, end) – end ist exklusiv (Abreisetag).
     */
    private fun generateDateRange(start: LocalDate, endExclusive: LocalDate): List<LocalDate> {
        val days = mutableListOf<LocalDate>()
        var current = start
        while (current.isBefore(endExclusive)) {
            days.add(current)
            current = current.plusDays(1)
        }
        return days
    }

    /**
     * Legacy-Fallback für ältere Routen ohne scheduledDate.
     */
    private fun assignMissingRouteDates(camp: BaseCamp, allRoutes: List<privat.velohub.entity.CyclingRoute>): Map<UUID, LocalDate> {
        val unscheduled = allRoutes.filter { it.scheduledDate == null }
        if (unscheduled.isEmpty()) return emptyMap()

        val stayDays = generateDateRange(camp.arrivalDate, camp.departureDate)
        if (stayDays.isEmpty()) return emptyMap()

        val blocked = mutableSetOf<LocalDate>()
        blocked.addAll(camp.restDays.map { it.date })
        blocked.addAll(allRoutes.mapNotNull { it.scheduledDate })

        val freeDays = stayDays.filter { it !in blocked }
        val byOrder = unscheduled.sortedBy { it.orderIndex }

        val assigned = mutableMapOf<UUID, LocalDate>()
        for ((idx, route) in byOrder.withIndex()) {
            val date = freeDays.getOrNull(idx) ?: stayDays.first()
            route.id?.let { assigned[it] = date }
        }
        return assigned
    }

    /**
     * Findet die passende Unterkunft für ein bestimmtes Datum.
     * Die Nacht "gehört" zum Tag: checkIn <= date < checkOut
     */
    private fun findAccommodationForDate(accommodations: List<Accommodation>, date: LocalDate): AccommodationSummary? {
        val match = accommodations.firstOrNull { acc ->
            !date.isBefore(acc.checkInDate) && date.isBefore(acc.checkOutDate)
        } ?: return null

        return AccommodationSummary(
            accommodationId = match.id!!,
            name = match.name,
            location = GeometryMapper.toPointDto(match.location),
            bookingUrl = match.bookingUrl
        )
    }

    private fun toTransferSummary(transfer: Transfer): TransferSummary = TransferSummary(
        transferId = transfer.id!!,
        fromCampName = transfer.fromCamp.name,
        toCampName = transfer.toCamp.name,
        distanceKm = transfer.distanceKm,
        durationMinutes = transfer.durationMinutes
    )
}


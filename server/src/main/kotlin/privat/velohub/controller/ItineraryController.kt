package privat.velohub.controller

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import privat.velohub.dto.itinerary.ItineraryResponse
import privat.velohub.service.ItineraryService
import java.util.*

@RestController
@RequestMapping("/api/trips/{tripId}/itinerary")
class ItineraryController(
    private val itineraryService: ItineraryService
) {

    /**
     * Generiert den vollständigen Tag-für-Tag-Reiseplan eines Trips.
     *
     * Der Reiseplan wird on-the-fly aus den vorhandenen Daten berechnet (kein eigener Datensatz).
     * Er aggregiert BaseCamps, CyclingRoutes (scheduledDate), Transfers (scheduledDate),
     * und Accommodations (checkIn/checkOut) zu einer chronologischen Übersicht.
     *
     * Tagestypen:
     * - CYCLING:            Mindestens eine Tour ist geplant
     * - TRANSFER_DEPARTURE: Abfahrt zum nächsten BaseCamp
     * - TRANSFER_ARRIVAL:   Ankunft vom vorherigen BaseCamp
     * - REST_DAY:           Keine Aktivität geplant
     */
    @GetMapping
    fun getItinerary(@PathVariable tripId: UUID): ResponseEntity<ItineraryResponse> =
        ResponseEntity.ok(itineraryService.generateItinerary(tripId))
}


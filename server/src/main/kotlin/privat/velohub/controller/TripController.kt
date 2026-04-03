package privat.velohub.controller

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import privat.velohub.dto.trip.TripCreateRequest
import privat.velohub.dto.trip.TripResponse
import privat.velohub.dto.trip.TripStatsResponse
import privat.velohub.dto.trip.TripUpdateRequest
import privat.velohub.service.TripService
import privat.velohub.service.TripStatsService
import java.util.*

@RestController
@RequestMapping("/api/trips")
class TripController(
    private val tripService: TripService,
    private val tripStatsService: TripStatsService
) {

    @GetMapping
    fun getAll(): ResponseEntity<List<TripResponse>> =
        ResponseEntity.ok(tripService.getAll())

    @GetMapping("/{id}")
    fun getById(@PathVariable id: UUID): ResponseEntity<TripResponse> =
        ResponseEntity.ok(tripService.getById(id))

    /**
     * Aggregierte Trip-Statistiken: Gesamtdauer, km Rad/Auto, Höhenmeter,
     * Anzahl Rad-/Ruhe-/Transfertage etc.
     */
    @GetMapping("/{id}/stats")
    fun getStats(@PathVariable id: UUID): ResponseEntity<TripStatsResponse> =
        ResponseEntity.ok(tripStatsService.getStats(id))

    @PostMapping
    fun create(@Valid @RequestBody request: TripCreateRequest): ResponseEntity<TripResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(tripService.create(request))

    @PutMapping("/{id}")
    fun update(
        @PathVariable id: UUID,
        @Valid @RequestBody request: TripUpdateRequest
    ): ResponseEntity<TripResponse> =
        ResponseEntity.ok(tripService.update(id, request))

    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: UUID): ResponseEntity<Void> {
        tripService.delete(id)
        return ResponseEntity.noContent().build()
    }
}


package privat.velohub.controller

import jakarta.validation.Valid
import org.springframework.format.annotation.DateTimeFormat
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import privat.velohub.dto.basecamp.BaseCampCreateRequest
import privat.velohub.dto.basecamp.BaseCampReorderItem
import privat.velohub.dto.basecamp.BaseCampResponse
import privat.velohub.dto.basecamp.BaseCampStatsResponse
import privat.velohub.dto.basecamp.BaseCampUpdateRequest
import privat.velohub.dto.basecamp.RestDayReorderItem
import privat.velohub.service.BaseCampService
import java.time.LocalDate
import java.util.*

@RestController
@RequestMapping("/api/trips/{tripId}/basecamps")
class BaseCampController(
    private val baseCampService: BaseCampService
) {

    @GetMapping
    fun getAllByTrip(@PathVariable tripId: UUID): ResponseEntity<List<BaseCampResponse>> =
        ResponseEntity.ok(baseCampService.getAllByTripId(tripId))

    @GetMapping("/{baseCampId}")
    fun getById(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID
    ): ResponseEntity<BaseCampResponse> =
        ResponseEntity.ok(baseCampService.getById(baseCampId))

    /** Aggregierte km/Hm-Statistiken aller Sternfahrten dieses BaseCamps */
    @GetMapping("/{baseCampId}/stats")
    fun getStats(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID
    ): ResponseEntity<BaseCampStatsResponse> =
        ResponseEntity.ok(baseCampService.getStats(baseCampId))

    @PostMapping
    fun create(
        @PathVariable tripId: UUID,
        @Valid @RequestBody request: BaseCampCreateRequest
    ): ResponseEntity<BaseCampResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(baseCampService.create(tripId, request))

    @PutMapping("/{baseCampId}")
    fun update(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @Valid @RequestBody request: BaseCampUpdateRequest
    ): ResponseEntity<BaseCampResponse> =
        ResponseEntity.ok(baseCampService.update(baseCampId, request))

    @DeleteMapping("/{baseCampId}")
    fun delete(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID
    ): ResponseEntity<Void> {
        baseCampService.delete(baseCampId)
        return ResponseEntity.noContent().build()
    }

    @PostMapping("/{baseCampId}/rest-days")
    fun addRestDay(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) date: LocalDate
    ): ResponseEntity<BaseCampResponse> =
        ResponseEntity.ok(baseCampService.addRestDay(baseCampId, date))

    @DeleteMapping("/{baseCampId}/rest-days/{date}")
    fun removeRestDay(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) date: LocalDate
    ): ResponseEntity<BaseCampResponse> =
        ResponseEntity.ok(baseCampService.removeRestDay(baseCampId, date))

    @PatchMapping("/{baseCampId}/rest-days/reorder")
    fun reorderRestDays(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @RequestBody items: List<RestDayReorderItem>
    ): ResponseEntity<Void> {
        baseCampService.reorderRestDays(baseCampId, items)
        return ResponseEntity.noContent().build()
    }

    @PatchMapping("/reorder")
    fun reorderBaseCamps(
        @PathVariable tripId: UUID,
        @RequestBody items: List<BaseCampReorderItem>
    ): ResponseEntity<Void> {
        baseCampService.reorderBaseCamps(tripId, items)
        return ResponseEntity.noContent().build()
    }
}


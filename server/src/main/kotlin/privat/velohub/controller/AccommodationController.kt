package privat.velohub.controller

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import privat.velohub.dto.accommodation.AccommodationCreateRequest
import privat.velohub.dto.accommodation.AccommodationResponse
import privat.velohub.dto.accommodation.AccommodationUpdateRequest
import privat.velohub.service.AccommodationService
import java.util.*

@RestController
@RequestMapping("/api/trips/{tripId}/basecamps/{baseCampId}/accommodation")
class AccommodationController(
    private val accommodationService: AccommodationService
) {

    /** Alle Unterkünfte des BaseCamps, sortiert nach Check in Datum */
    @GetMapping
    fun getAllByBaseCamp(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID
    ): ResponseEntity<List<AccommodationResponse>> =
        ResponseEntity.ok(accommodationService.getAllByBaseCampId(baseCampId))

    @GetMapping("/{accommodationId}")
    fun getById(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable accommodationId: UUID
    ): ResponseEntity<AccommodationResponse> =
        ResponseEntity.ok(accommodationService.getById(accommodationId))

    @PostMapping
    fun create(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @Valid @RequestBody request: AccommodationCreateRequest
    ): ResponseEntity<AccommodationResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(accommodationService.create(baseCampId, request))

    @PutMapping("/{accommodationId}")
    fun update(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable accommodationId: UUID,
        @Valid @RequestBody request: AccommodationUpdateRequest
    ): ResponseEntity<AccommodationResponse> =
        ResponseEntity.ok(accommodationService.update(accommodationId, request))

    @DeleteMapping("/{accommodationId}")
    fun delete(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable accommodationId: UUID
    ): ResponseEntity<Void> {
        accommodationService.delete(accommodationId)
        return ResponseEntity.noContent().build()
    }
}

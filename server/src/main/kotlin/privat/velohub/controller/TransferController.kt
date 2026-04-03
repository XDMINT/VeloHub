package privat.velohub.controller

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import privat.velohub.dto.transfer.TransferCreateRequest
import privat.velohub.dto.transfer.TransferResponse
import privat.velohub.dto.transfer.TransferUpdateRequest
import privat.velohub.service.TransferService
import java.util.*

@RestController
@RequestMapping("/api/trips/{tripId}/transfers")
class TransferController(
    private val transferService: TransferService
) {

    @GetMapping
    fun getAllByTrip(@PathVariable tripId: UUID): ResponseEntity<List<TransferResponse>> =
        ResponseEntity.ok(transferService.getAllByTripId(tripId))

    @GetMapping("/{transferId}")
    fun getById(
        @PathVariable tripId: UUID,
        @PathVariable transferId: UUID
    ): ResponseEntity<TransferResponse> =
        ResponseEntity.ok(transferService.getById(transferId))

    @PostMapping
    fun create(
        @PathVariable tripId: UUID,
        @Valid @RequestBody request: TransferCreateRequest
    ): ResponseEntity<TransferResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(transferService.create(tripId, request))

    @PutMapping("/{transferId}")
    fun update(
        @PathVariable tripId: UUID,
        @PathVariable transferId: UUID,
        @Valid @RequestBody request: TransferUpdateRequest
    ): ResponseEntity<TransferResponse> =
        ResponseEntity.ok(transferService.update(transferId, request))

    /**
     * Route via OpenRouteService neu berechnen (z. B. nach Positionsänderung eines BaseCamps).
     */
    @PostMapping("/{transferId}/recalculate")
    fun recalculate(
        @PathVariable tripId: UUID,
        @PathVariable transferId: UUID
    ): ResponseEntity<TransferResponse> =
        ResponseEntity.ok(transferService.recalculateRoute(transferId))

    @DeleteMapping("/{transferId}")
    fun delete(
        @PathVariable tripId: UUID,
        @PathVariable transferId: UUID
    ): ResponseEntity<Void> {
        transferService.delete(transferId)
        return ResponseEntity.noContent().build()
    }
}

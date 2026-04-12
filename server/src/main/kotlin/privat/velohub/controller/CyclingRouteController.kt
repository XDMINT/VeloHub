package privat.velohub.controller

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile
import privat.velohub.dto.cyclingroute.CyclingRouteCreateRequest
import privat.velohub.dto.cyclingroute.CyclingRouteResponse
import privat.velohub.dto.cyclingroute.CyclingRouteUpdateRequest
import privat.velohub.dto.cyclingroute.ElevationProfileResponse
import privat.velohub.dto.cyclingroute.RouteReorderRequest
import privat.velohub.service.CyclingRouteService
import java.util.*

@RestController
@RequestMapping("/api/trips/{tripId}/basecamps/{baseCampId}/routes")
class CyclingRouteController(
    private val cyclingRouteService: CyclingRouteService
) {

    @GetMapping
    fun getAllByBaseCamp(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID
    ): ResponseEntity<List<CyclingRouteResponse>> =
        ResponseEntity.ok(cyclingRouteService.getAllByBaseCampId(baseCampId))

    @GetMapping("/{routeId}")
    fun getById(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable routeId: UUID
    ): ResponseEntity<CyclingRouteResponse> =
        ResponseEntity.ok(cyclingRouteService.getById(routeId))

    /**
     * Höhenprofil einer Route – für Chart-Darstellung und Karten-Hover.
     *
     * Jeder Punkt enthält:
     * - distanceMeters: kumulative Distanz vom Start (X-Achse Chart)
     * - elevation:      Höhe über NN (Y-Achse Chart), null wenn GPX keine <ele> hatte
     * - longitude/latitude: Position für Mapbox-Marker beim Hover
     * - gradePct:       Steigung in % zum nächsten Punkt (Segment-Einfärbung)
     */
    @GetMapping("/{routeId}/elevation-profile")
    fun getElevationProfile(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable routeId: UUID
    ): ResponseEntity<ElevationProfileResponse> =
        ResponseEntity.ok(cyclingRouteService.getElevationProfile(routeId))

    @PostMapping
    fun create(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @Valid @RequestBody request: CyclingRouteCreateRequest
    ): ResponseEntity<CyclingRouteResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(cyclingRouteService.create(baseCampId, request))

    @PatchMapping("/reorder")
    fun reorder(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @RequestBody request: RouteReorderRequest
    ): ResponseEntity<Void> {
        cyclingRouteService.reorder(request)
        return ResponseEntity.noContent().build()
    }

    /**
     * GPX-Datei hochladen und als Sternfahrt importieren.
     *
     * Die Route wird automatisch mit Douglas-Peucker vereinfacht und
     * Distanz + Höhenmeter werden aus den GPS-Daten berechnet.
     *
     * Form-Parameter:
     * - `file`          – GPX-Datei (Pflicht)
     * - `name`          – Name der Route (optional, überschreibt GPX-internen Namen)
     * - `scheduledDate` – Geplantes Datum (optional, Format: yyyy-MM-dd)
     */
    @PostMapping("/gpx", consumes = [MediaType.MULTIPART_FORM_DATA_VALUE])
    fun importFromGpx(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @RequestPart("file") file: MultipartFile,
        @RequestParam("name", required = false) name: String?,
        @RequestParam("scheduledDate", required = false) scheduledDate: java.time.LocalDate?
    ): ResponseEntity<CyclingRouteResponse> =
        ResponseEntity.status(HttpStatus.CREATED)
            .body(cyclingRouteService.importFromGpx(baseCampId, file, name, scheduledDate))

    @PutMapping("/{routeId}")
    fun update(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable routeId: UUID,
        @Valid @RequestBody request: CyclingRouteUpdateRequest
    ): ResponseEntity<CyclingRouteResponse> =
        ResponseEntity.ok(cyclingRouteService.update(routeId, request))

    @DeleteMapping("/{routeId}")
    fun delete(
        @PathVariable tripId: UUID,
        @PathVariable baseCampId: UUID,
        @PathVariable routeId: UUID
    ): ResponseEntity<Void> {
        cyclingRouteService.delete(routeId)
        return ResponseEntity.noContent().build()
    }
}


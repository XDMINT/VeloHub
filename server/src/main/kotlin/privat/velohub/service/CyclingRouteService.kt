package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.multipart.MultipartFile
import privat.velohub.dto.cyclingroute.CyclingRouteCreateRequest
import privat.velohub.dto.cyclingroute.CyclingRouteResponse
import privat.velohub.dto.cyclingroute.CyclingRouteUpdateRequest
import privat.velohub.dto.cyclingroute.ElevationPoint
import privat.velohub.dto.cyclingroute.ElevationProfileResponse
import privat.velohub.dto.cyclingroute.RouteReorderRequest
import privat.velohub.entity.CyclingRoute
import privat.velohub.exception.InvalidOperationException
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.CyclingRouteMapper
import privat.velohub.mapper.GeometryMapper
import privat.velohub.repository.BaseCampRepository
import privat.velohub.repository.CyclingRouteRepository
import privat.velohub.util.GeoUtils
import java.time.LocalDate
import java.util.*

@Service
@Transactional
class CyclingRouteService(
    private val cyclingRouteRepository: CyclingRouteRepository,
    private val baseCampRepository: BaseCampRepository,
    private val gpxService: GpxService
) {

    @Transactional(readOnly = true)
    fun getAllByBaseCampId(baseCampId: UUID): List<CyclingRouteResponse> =
        cyclingRouteRepository.findByBaseCampIdOrderByOrderIndexAsc(baseCampId)
            .map { CyclingRouteMapper.toResponse(it) }

    @Transactional(readOnly = true)
    fun getById(routeId: UUID): CyclingRouteResponse {
        val route = findOrThrow(routeId)
        return CyclingRouteMapper.toResponse(route)
    }

    fun create(baseCampId: UUID, request: CyclingRouteCreateRequest): CyclingRouteResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)

        request.scheduledDate?.let {
            validateScheduledDate(it, baseCamp.arrivalDate, baseCamp.departureDate)
        }

        val orderIndex = request.orderIndex ?: cyclingRouteRepository.countByBaseCampId(baseCampId)
        val route = CyclingRouteMapper.toEntity(request, baseCamp, orderIndex)
        return CyclingRouteMapper.toResponse(cyclingRouteRepository.save(route))
    }

    /**
     * Importiert eine GPX-Datei als neue Sternfahrt.
     *
     * @param baseCampId   Ziel-BaseCamp
     * @param file         GPX-Datei (multipart)
     * @param nameOverride Optionaler Name (überschreibt GPX-Namen)
     * @param scheduledDate Geplantes Datum (optional)
     */
    fun importFromGpx(
        baseCampId: UUID,
        file: MultipartFile,
        nameOverride: String?,
        scheduledDate: LocalDate? = null
    ): CyclingRouteResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)
        val gpxResult = gpxService.parse(file)

        scheduledDate?.let {
            validateScheduledDate(it, baseCamp.arrivalDate, baseCamp.departureDate)
        }

        val name = nameOverride?.takeIf { it.isNotBlank() }
            ?: gpxResult.name?.takeIf { it.isNotBlank() }
            ?: file.originalFilename?.removeSuffix(".gpx")?.removeSuffix(".GPX")
            ?: "Unbenannte Route"

        val orderIndex = cyclingRouteRepository.countByBaseCampId(baseCampId)

        val route = CyclingRoute(
            baseCamp = baseCamp,
            name = name,
            distanceMeters = gpxResult.distanceMeters,
            elevationGain = gpxResult.elevationGain,
            trackGeom = gpxResult.trackGeom,
            orderIndex = orderIndex,
            scheduledDate = scheduledDate
        )

        val saved = cyclingRouteRepository.save(route)
        return CyclingRouteMapper.toResponse(saved, gpxResult)
    }

    fun update(routeId: UUID, request: CyclingRouteUpdateRequest): CyclingRouteResponse {
        val route = findOrThrow(routeId)

        request.scheduledDate?.let {
            validateScheduledDate(it, route.baseCamp.arrivalDate, route.baseCamp.departureDate)
        }

        route.name = request.name
        route.distanceMeters = request.distanceMeters
        route.elevationGain = request.elevationGain
        route.trackGeom = GeometryMapper.toLineString(request.trackGeom)
        route.orderIndex = request.orderIndex
        route.scheduledDate = request.scheduledDate

        return CyclingRouteMapper.toResponse(cyclingRouteRepository.save(route))
    }

    /**
     * Berechnet das Höhenprofil einer Route aus den gespeicherten LineString-Koordinaten.
     */
    @Transactional(readOnly = true)
    fun getElevationProfile(routeId: UUID): ElevationProfileResponse {
        val route = findOrThrow(routeId)
        val coords = route.trackGeom.coordinates

        val hasElevationData = coords.any { !it.z.isNaN() }

        var cumulativeDistance = 0.0
        val points = mutableListOf<ElevationPoint>()

        for (i in coords.indices) {
            if (i > 0) {
                cumulativeDistance += GeoUtils.haversineDistance(
                    lat1 = coords[i - 1].y, lon1 = coords[i - 1].x,
                    lat2 = coords[i].y,     lon2 = coords[i].x
                )
            }

            val elevation = if (hasElevationData && !coords[i].z.isNaN()) coords[i].z else null

            val gradePct = if (hasElevationData && i < coords.size - 1 && elevation != null) {
                val nextCoord = coords[i + 1]
                val nextEle = if (!nextCoord.z.isNaN()) nextCoord.z else null
                val horizDist = GeoUtils.haversineDistance(
                    lat1 = coords[i].y, lon1 = coords[i].x,
                    lat2 = nextCoord.y, lon2 = nextCoord.x
                )
                if (nextEle != null) GeoUtils.gradePct(nextEle - elevation, horizDist) else null
            } else null

            points.add(
                ElevationPoint(
                    distanceMeters = cumulativeDistance,
                    elevation = elevation,
                    longitude = coords[i].x,
                    latitude = coords[i].y,
                    gradePct = gradePct
                )
            )
        }

        return ElevationProfileResponse(
            routeId = routeId,
            routeName = route.name,
            totalDistanceMeters = cumulativeDistance,
            hasElevationData = hasElevationData,
            points = points
        )
    }

    fun reorder(request: RouteReorderRequest) {
        request.items.forEach { item ->
            cyclingRouteRepository.findById(item.id).ifPresent { route ->
                route.orderIndex = item.orderIndex
            }
        }
        // Flush erfolgt am Transaktionsende automatisch
    }

    fun delete(routeId: UUID) {
        if (!cyclingRouteRepository.existsById(routeId)) {
            throw ResourceNotFoundException("CyclingRoute mit ID $routeId nicht gefunden")
        }
        cyclingRouteRepository.deleteById(routeId)
    }

    private fun findOrThrow(id: UUID): CyclingRoute =
        cyclingRouteRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("CyclingRoute mit ID $id nicht gefunden") }

    private fun findBaseCampOrThrow(id: UUID) =
        baseCampRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("BaseCamp mit ID $id nicht gefunden") }

    private fun validateScheduledDate(date: LocalDate, arrival: LocalDate, departure: LocalDate) {
        if (date.isBefore(arrival) || date.isAfter(departure.minusDays(1))) {
            throw InvalidOperationException(
                "Geplantes Datum ($date) muss im Aufenthaltszeitraum des BaseCamps liegen ($arrival bis ${departure.minusDays(1)})"
            )
        }
    }
}

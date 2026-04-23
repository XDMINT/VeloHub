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
import privat.velohub.entity.BaseCamp
import privat.velohub.entity.CyclingRoute
import privat.velohub.exception.InvalidOperationException
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.CyclingRouteMapper
import privat.velohub.mapper.GeometryMapper
import privat.velohub.repository.BaseCampRepository
import privat.velohub.repository.CyclingRouteRepository
import privat.velohub.security.CurrentUserProvider
import privat.velohub.util.GeoUtils
import java.time.LocalDate
import java.util.*

@Service
@Transactional
class CyclingRouteService(
    private val cyclingRouteRepository: CyclingRouteRepository,
    private val baseCampRepository: BaseCampRepository,
    private val gpxService: GpxService,
    private val currentUserProvider: CurrentUserProvider
) {

    @Transactional(readOnly = true)
    fun getAllByBaseCampId(baseCampId: UUID): List<CyclingRouteResponse> =
        cyclingRouteRepository.findByBaseCampIdAndBaseCampTripOwnerIdOrderByOrderIndexAsc(
            baseCampId,
            currentUserProvider.getUserIdOrThrow()
        )
            .map { CyclingRouteMapper.toResponse(it) }

    @Transactional(readOnly = true)
    fun getById(routeId: UUID): CyclingRouteResponse {
        val route = findOrThrow(routeId)
        return CyclingRouteMapper.toResponse(route)
    }

    fun create(baseCampId: UUID, request: CyclingRouteCreateRequest): CyclingRouteResponse {
        val baseCamp = findBaseCampOrThrow(baseCampId)

        val scheduledDate = request.scheduledDate ?: suggestScheduledDate(baseCamp)

        scheduledDate?.let {
            validateScheduledDate(it, baseCamp.arrivalDate, baseCamp.departureDate)
        }

        val orderIndex = request.orderIndex ?: cyclingRouteRepository.countByBaseCampId(baseCampId)
        val route = CyclingRouteMapper.toEntity(request.copy(scheduledDate = scheduledDate), baseCamp, orderIndex)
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

        val effectiveScheduledDate = scheduledDate ?: suggestScheduledDate(baseCamp)

        effectiveScheduledDate?.let {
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
            scheduledDate = effectiveScheduledDate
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
        val ownerId = currentUserProvider.getUserIdOrThrow()
        val affectedBaseCampIds = mutableSetOf<UUID>()
        request.items.forEach { item ->
            cyclingRouteRepository.findByIdAndBaseCampTripOwnerId(item.id, ownerId)?.let { route ->
                route.orderIndex = item.orderIndex
                route.baseCamp.id?.let { affectedBaseCampIds.add(it) }
            }
        }
        affectedBaseCampIds.forEach { baseCampId ->
            baseCampRepository.findByIdAndTripOwnerId(baseCampId, ownerId)?.let { alignRouteDatesToPlanOrder(it) }
        }
        // Flush erfolgt am Transaktionsende automatisch
    }

    fun delete(routeId: UUID) {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        // Idempotent delete: stale clients may still reference already removed routes.
        if (!cyclingRouteRepository.existsByIdAndBaseCampTripOwnerId(routeId, ownerId)) return
        cyclingRouteRepository.deleteById(routeId)
    }

    private fun findOrThrow(id: UUID): CyclingRoute {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        return cyclingRouteRepository.findByIdAndBaseCampTripOwnerId(id, ownerId)
            ?: throw ResourceNotFoundException("CyclingRoute mit ID $id nicht gefunden")
    }

    private fun findBaseCampOrThrow(id: UUID): BaseCamp {
        val ownerId = currentUserProvider.getUserIdOrThrow()
        return baseCampRepository.findByIdAndTripOwnerId(id, ownerId)
            ?: throw ResourceNotFoundException("BaseCamp mit ID $id nicht gefunden")
    }

    private fun validateScheduledDate(date: LocalDate, arrival: LocalDate, departure: LocalDate) {
        if (date.isBefore(arrival) || date.isAfter(departure.minusDays(1))) {
            throw InvalidOperationException(
                "Geplantes Datum ($date) muss im Aufenthaltszeitraum des BaseCamps liegen ($arrival bis ${departure.minusDays(1)})"
            )
        }
    }

    private fun alignRouteDatesToPlanOrder(baseCamp: BaseCamp) {
        val baseCampId = baseCamp.id ?: return
        val routes = cyclingRouteRepository.findByBaseCampIdOrderByOrderIndexAsc(baseCampId)
        if (routes.isEmpty()) return

        val stayDays = mutableListOf<LocalDate>()
        var current = baseCamp.arrivalDate
        while (current.isBefore(baseCamp.departureDate)) {
            stayDays.add(current)
            current = current.plusDays(1)
        }
        if (stayDays.isEmpty()) return

        data class PlanItem(val orderIndex: Int, val route: CyclingRoute?)
        val plan = mutableListOf<PlanItem>()
        plan.addAll(routes.map { PlanItem(orderIndex = it.orderIndex, route = it) })
        plan.addAll(baseCamp.restDays.map { PlanItem(orderIndex = it.orderIndex, route = null) })
        plan.sortBy { it.orderIndex }

        var slot = 0
        for (item in plan) {
            val date = stayDays.getOrElse(slot) { stayDays.last() }
            if (item.route != null) {
                item.route.scheduledDate = date
            }
            if (slot < stayDays.lastIndex) slot += 1
        }

        cyclingRouteRepository.saveAll(routes)
    }

    private fun suggestScheduledDate(baseCamp: BaseCamp): LocalDate? {
        val stayDays = mutableListOf<LocalDate>()
        var current = baseCamp.arrivalDate
        val endExclusive = baseCamp.departureDate
        while (current.isBefore(endExclusive)) {
            stayDays.add(current)
            current = current.plusDays(1)
        }

        if (stayDays.isEmpty()) return null

        val blockedDays = mutableSetOf<LocalDate>()
        blockedDays.addAll(baseCamp.restDays.map { it.date })
        blockedDays.addAll(
            cyclingRouteRepository
                .findByBaseCampId(baseCamp.id!!)
                .mapNotNull { it.scheduledDate }
        )

        return stayDays.firstOrNull { it !in blockedDays } ?: stayDays.first()
    }
}

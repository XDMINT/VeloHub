package privat.velohub.mapper

import privat.velohub.dto.cyclingroute.CyclingRouteCreateRequest
import privat.velohub.dto.cyclingroute.CyclingRouteResponse
import privat.velohub.dto.cyclingroute.GpxImportInfo
import privat.velohub.entity.BaseCamp
import privat.velohub.entity.CyclingRoute
import privat.velohub.service.GpxService

object CyclingRouteMapper {

    fun toEntity(request: CyclingRouteCreateRequest, baseCamp: BaseCamp, orderIndex: Int): CyclingRoute = CyclingRoute(
        baseCamp = baseCamp,
        name = request.name,
        distanceMeters = request.distanceMeters,
        elevationGain = request.elevationGain,
        trackGeom = GeometryMapper.toLineString(request.trackGeom),
        orderIndex = orderIndex,
        scheduledDate = request.scheduledDate
    )

    fun toResponse(entity: CyclingRoute, gpxImportInfo: GpxImportInfo? = null): CyclingRouteResponse =
        CyclingRouteResponse(
            id = entity.id!!,
            baseCampId = entity.baseCamp.id!!,
            name = entity.name,
            distanceMeters = entity.distanceMeters,
            elevationGain = entity.elevationGain,
            trackGeom = GeometryMapper.toLineStringDto(entity.trackGeom),
            orderIndex = entity.orderIndex,
            scheduledDate = entity.scheduledDate,
            gpxImportInfo = gpxImportInfo
        )

    fun toResponse(entity: CyclingRoute, gpxResult: GpxService.GpxParseResult): CyclingRouteResponse =
        toResponse(
            entity,
            GpxImportInfo(
                originalPointCount = gpxResult.originalPointCount,
                simplifiedPointCount = gpxResult.simplifiedPointCount
            )
        )
}

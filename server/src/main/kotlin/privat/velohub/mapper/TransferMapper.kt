package privat.velohub.mapper

import privat.velohub.dto.transfer.TransferCreateRequest
import privat.velohub.dto.transfer.TransferResponse
import privat.velohub.entity.BaseCamp
import privat.velohub.entity.Transfer
import privat.velohub.entity.Trip
import privat.velohub.service.RouteResult

object TransferMapper {

    fun toEntity(
        request: TransferCreateRequest,
        trip: Trip,
        fromCamp: BaseCamp,
        toCamp: BaseCamp,
        routeResult: RouteResult? = null
    ): Transfer = Transfer(
        trip = trip,
        fromCamp = fromCamp,
        toCamp = toCamp,
        distanceKm = request.distanceKm ?: routeResult?.distanceKm
            ?: error("distanceKm fehlt und Auto-Routing lieferte kein Ergebnis"),
        durationMinutes = request.durationMinutes ?: routeResult?.durationMinutes
            ?: error("durationMinutes fehlt und Auto-Routing lieferte kein Ergebnis"),
        routeGeom = request.routeGeom?.let { GeometryMapper.toLineString(it) } ?: routeResult?.geometry,
        scheduledDate = request.scheduledDate
    )

    fun toResponse(entity: Transfer): TransferResponse = TransferResponse(
        id = entity.id!!,
        tripId = entity.trip.id!!,
        fromCampId = entity.fromCamp.id!!,
        toCampId = entity.toCamp.id!!,
        distanceKm = entity.distanceKm,
        durationMinutes = entity.durationMinutes,
        routeGeom = entity.routeGeom?.let { GeometryMapper.toLineStringDto(it) },
        scheduledDate = entity.scheduledDate
    )
}

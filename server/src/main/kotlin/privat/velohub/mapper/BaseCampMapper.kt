package privat.velohub.mapper

import privat.velohub.dto.basecamp.BaseCampCreateRequest
import privat.velohub.dto.basecamp.BaseCampResponse
import privat.velohub.dto.basecamp.RestDayItem
import privat.velohub.entity.BaseCamp
import privat.velohub.entity.Trip

object BaseCampMapper {

    fun toEntity(request: BaseCampCreateRequest, trip: Trip, orderIndex: Int): BaseCamp = BaseCamp(
        trip = trip,
        name = request.name,
        location = GeometryMapper.toPoint(request.location),
        arrivalDate = request.arrivalDate,
        departureDate = request.departureDate,
        orderIndex = orderIndex
    )

    fun toResponse(entity: BaseCamp): BaseCampResponse = BaseCampResponse(
        id = entity.id!!,
        tripId = entity.trip.id!!,
        name = entity.name,
        location = GeometryMapper.toPointDto(entity.location),
        arrivalDate = entity.arrivalDate,
        departureDate = entity.departureDate,
        orderIndex = entity.orderIndex,
        restDays = entity.restDays.sortedBy { it.orderIndex }.map { RestDayItem(it.date, it.orderIndex) }
    )
}


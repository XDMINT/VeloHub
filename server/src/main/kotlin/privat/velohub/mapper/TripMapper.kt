package privat.velohub.mapper

import privat.velohub.dto.trip.TripCreateRequest
import privat.velohub.dto.trip.TripResponse
import privat.velohub.entity.Trip

object TripMapper {

    fun toEntity(request: TripCreateRequest): Trip = Trip(
        name = request.name,
        description = request.description
    )

    fun toResponse(entity: Trip): TripResponse = TripResponse(
        id = entity.id!!,
        name = entity.name,
        description = entity.description,
        createdAt = entity.createdAt!!
    )
}


package privat.velohub.mapper

import privat.velohub.dto.trip.TripCreateRequest
import privat.velohub.dto.trip.TripResponse
import privat.velohub.entity.Trip
import java.time.Instant

object TripMapper {

    fun toEntity(request: TripCreateRequest, ownerId: java.util.UUID): Trip = Trip(
        name = request.name,
        ownerId = ownerId,
        description = request.description
    )

    fun toResponse(entity: Trip): TripResponse = TripResponse(
        id = entity.id!!,
        name = entity.name,
        description = entity.description,
        createdAt = entity.createdAt ?: Instant.now()
    )
}


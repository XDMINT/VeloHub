package privat.velohub.mapper

import privat.velohub.dto.accommodation.AccommodationCreateRequest
import privat.velohub.dto.accommodation.AccommodationResponse
import privat.velohub.entity.Accommodation
import privat.velohub.entity.BaseCamp

object AccommodationMapper {

    fun toEntity(request: AccommodationCreateRequest, baseCamp: BaseCamp): Accommodation = Accommodation(
        baseCamp = baseCamp,
        name = request.name,
        location = GeometryMapper.toPoint(request.location),
        bookingUrl = request.bookingUrl,
        checkInDate = request.checkInDate,
        checkOutDate = request.checkOutDate
    )

    fun toResponse(entity: Accommodation): AccommodationResponse = AccommodationResponse(
        id = entity.id!!,
        baseCampId = entity.baseCamp.id!!,
        name = entity.name,
        location = GeometryMapper.toPointDto(entity.location),
        bookingUrl = entity.bookingUrl,
        checkInDate = entity.checkInDate,
        checkOutDate = entity.checkOutDate
    )
}

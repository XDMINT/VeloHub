package privat.velohub.dto.accommodation

import privat.velohub.dto.geometry.PointDto
import java.time.LocalDate
import java.util.*

data class AccommodationResponse(
    val id: UUID,
    val baseCampId: UUID,
    val name: String,
    val location: PointDto,
    val bookingUrl: String?,
    val checkInDate: LocalDate,
    val checkOutDate: LocalDate
)

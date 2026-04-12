package privat.velohub.dto.basecamp

import privat.velohub.dto.geometry.PointDto
import java.time.LocalDate
import java.util.*

data class BaseCampResponse(
    val id: UUID,
    val tripId: UUID,
    val name: String,
    val location: PointDto,
    val arrivalDate: LocalDate,
    val departureDate: LocalDate,
    val orderIndex: Int,
    val restDays: List<RestDayItem>
)


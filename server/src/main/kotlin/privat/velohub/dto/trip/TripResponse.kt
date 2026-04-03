package privat.velohub.dto.trip

import java.time.Instant
import java.util.*

data class TripResponse(
    val id: UUID,
    val name: String,
    val description: String?,
    val createdAt: Instant
)


package privat.velohub.dto.transfer

import privat.velohub.dto.geometry.LineStringDto
import java.time.LocalDate
import java.util.*

data class TransferResponse(
    val id: UUID,
    val tripId: UUID,
    val fromCampId: UUID,
    val toCampId: UUID,
    val distanceKm: Double,
    val durationMinutes: Int,
    val routeGeom: LineStringDto?,
    /** Geplantes Datum des Transfers, null = automatisch am letzten Camp-Tag */
    val scheduledDate: LocalDate?
)


package privat.velohub.dto.transfer

import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Positive
import privat.velohub.dto.geometry.LineStringDto
import java.time.LocalDate

data class TransferUpdateRequest(
    @field:NotNull(message = "Distanz ist erforderlich")
    @field:Positive(message = "Distanz muss positiv sein")
    val distanceKm: Double,

    @field:NotNull(message = "Dauer ist erforderlich")
    @field:Positive(message = "Dauer muss positiv sein")
    val durationMinutes: Int,

    val routeGeom: LineStringDto? = null,

    /** Geplantes Datum für den Transfer (muss im Aufenthaltszeitraum des Abfahrt-Camps liegen) */
    val scheduledDate: LocalDate? = null
)


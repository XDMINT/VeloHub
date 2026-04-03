package privat.velohub.dto.transfer

import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Positive
import privat.velohub.dto.geometry.LineStringDto
import java.time.LocalDate
import java.util.*

data class TransferCreateRequest(
    @field:NotNull(message = "fromCampId ist erforderlich")
    val fromCampId: UUID,

    @field:NotNull(message = "toCampId ist erforderlich")
    val toCampId: UUID,

    // Optionale manuelle Überschreibung – werden automatisch via Routing-API befüllt
    @field:Positive(message = "Distanz muss positiv sein")
    val distanceKm: Double? = null,

    @field:Positive(message = "Dauer muss positiv sein")
    val durationMinutes: Int? = null,

    val routeGeom: LineStringDto? = null,

    /** Geplantes Datum für den Transfer (muss im Aufenthaltszeitraum des Abfahrt-Camps liegen) */
    val scheduledDate: LocalDate? = null
)

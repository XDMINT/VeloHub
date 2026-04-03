package privat.velohub.dto.cyclingroute

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Positive
import jakarta.validation.constraints.Size
import privat.velohub.dto.geometry.LineStringDto
import java.time.LocalDate

data class CyclingRouteUpdateRequest(
    @field:NotBlank(message = "Name darf nicht leer sein")
    @field:Size(max = 255, message = "Name darf maximal 255 Zeichen lang sein")
    val name: String,

    @field:NotNull(message = "Distanz ist erforderlich")
    @field:Positive(message = "Distanz muss positiv sein")
    val distanceMeters: Double,

    @field:NotNull(message = "Höhenmeter sind erforderlich")
    @field:Positive(message = "Höhenmeter müssen positiv sein")
    val elevationGain: Double,

    @field:NotNull(message = "Track ist erforderlich")
    val trackGeom: LineStringDto,

    @field:NotNull(message = "OrderIndex ist erforderlich")
    val orderIndex: Int,

    val scheduledDate: LocalDate? = null
)

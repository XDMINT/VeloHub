package privat.velohub.dto.basecamp

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import privat.velohub.dto.geometry.PointDto
import java.time.LocalDate

data class BaseCampUpdateRequest(
    @field:NotBlank(message = "Name darf nicht leer sein")
    @field:Size(max = 255, message = "Name darf maximal 255 Zeichen lang sein")
    val name: String,

    @field:NotNull(message = "Location ist erforderlich")
    val location: PointDto,

    @field:NotNull(message = "Ankunftsdatum ist erforderlich")
    val arrivalDate: LocalDate,

    @field:NotNull(message = "Abreisedatum ist erforderlich")
    val departureDate: LocalDate,

    @field:NotNull(message = "OrderIndex ist erforderlich")
    val orderIndex: Int
)


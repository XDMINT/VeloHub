package privat.velohub.dto.accommodation

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import privat.velohub.dto.geometry.PointDto
import java.time.LocalDate

data class AccommodationCreateRequest(
    @field:NotBlank(message = "Name darf nicht leer sein")
    @field:Size(max = 255, message = "Name darf maximal 255 Zeichen lang sein")
    val name: String,

    @field:NotNull(message = "Location ist erforderlich")
    val location: PointDto,

    val bookingUrl: String? = null,

    @field:NotNull(message = "Check-in Datum ist erforderlich")
    val checkInDate: LocalDate,

    @field:NotNull(message = "Check-out Datum ist erforderlich")
    val checkOutDate: LocalDate
)

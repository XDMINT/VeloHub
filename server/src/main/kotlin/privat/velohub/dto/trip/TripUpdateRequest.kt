package privat.velohub.dto.trip

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class TripUpdateRequest(
    @field:NotBlank(message = "Name darf nicht leer sein")
    @field:Size(max = 255, message = "Name darf maximal 255 Zeichen lang sein")
    val name: String,

    val description: String? = null
)


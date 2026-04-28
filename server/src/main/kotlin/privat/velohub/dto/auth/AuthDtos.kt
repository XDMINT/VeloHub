package privat.velohub.dto.auth

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.util.UUID

data class AuthSessionResponse(
    val token: String,
    val refreshToken: String,
    val userId: UUID,
    val isRegistered: Boolean
)

data class RefreshTokenRequest(
    @field:NotBlank(message = "Refresh-Token darf nicht leer sein")
    val refreshToken: String
)

data class RegisterRequest(
    @field:Email(message = "Bitte eine gueltige E-Mail-Adresse angeben")
    @field:NotBlank(message = "E-Mail darf nicht leer sein")
    val email: String,

    @field:NotBlank(message = "Passwort darf nicht leer sein")
    @field:Size(min = 8, max = 128, message = "Passwort muss zwischen 8 und 128 Zeichen haben")
    val password: String
)

data class LoginRequest(
    @field:Email(message = "Bitte eine gueltige E-Mail-Adresse angeben")
    @field:NotBlank(message = "E-Mail darf nicht leer sein")
    val email: String,

    @field:NotBlank(message = "Passwort darf nicht leer sein")
    val password: String
)



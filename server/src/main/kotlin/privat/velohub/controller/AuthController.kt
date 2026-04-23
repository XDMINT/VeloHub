package privat.velohub.controller

import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import privat.velohub.dto.auth.AuthSessionResponse
import privat.velohub.dto.auth.LoginRequest
import privat.velohub.dto.auth.RegisterRequest
import privat.velohub.security.CurrentUserProvider
import privat.velohub.service.AuthService

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val authService: AuthService,
    private val currentUserProvider: CurrentUserProvider
) {

    @PostMapping("/guest-session")
    fun createGuestSession(): ResponseEntity<AuthSessionResponse> =
        ResponseEntity.ok(authService.createGuestSession())

    @PostMapping("/login")
    fun login(@Valid @RequestBody request: LoginRequest): ResponseEntity<AuthSessionResponse> =
        ResponseEntity.ok(authService.login(request))

    @PostMapping("/register")
    fun register(@Valid @RequestBody request: RegisterRequest): ResponseEntity<AuthSessionResponse> {
        val userId = currentUserProvider.getUserIdOrThrow()
        return ResponseEntity.ok(authService.registerGuest(userId, request))
    }
}



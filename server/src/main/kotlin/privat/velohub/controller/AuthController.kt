package privat.velohub.controller

import jakarta.validation.Valid
import jakarta.servlet.http.HttpServletRequest
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import privat.velohub.dto.auth.AuthSessionResponse
import privat.velohub.dto.auth.LoginRequest
import privat.velohub.dto.auth.RefreshTokenRequest
import privat.velohub.dto.auth.RegisterRequest
import privat.velohub.security.CurrentUserProvider
import privat.velohub.service.AuthRateLimitService
import privat.velohub.service.AuthService

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val authService: AuthService,
    private val currentUserProvider: CurrentUserProvider,
    private val authRateLimitService: AuthRateLimitService
) {

    private fun clientFingerprint(request: HttpServletRequest): String =
        request.getHeader("X-Forwarded-For")
            ?.split(',')
            ?.firstOrNull()
            ?.trim()
            ?.takeIf { it.isNotBlank() }
            ?: request.remoteAddr

    @PostMapping("/guest-session")
    fun createGuestSession(request: HttpServletRequest): ResponseEntity<AuthSessionResponse> {
        authRateLimitService.checkGuestSession(clientFingerprint(request))
        return ResponseEntity.ok(authService.createGuestSession())
    }

    @PostMapping("/login")
    fun login(
        @Valid @RequestBody payload: LoginRequest,
        request: HttpServletRequest
    ): ResponseEntity<AuthSessionResponse> {
        authRateLimitService.checkLogin(clientFingerprint(request), payload.email)
        return ResponseEntity.ok(authService.login(payload))
    }

    @PostMapping("/refresh")
    fun refresh(
        @Valid @RequestBody payload: RefreshTokenRequest,
        request: HttpServletRequest
    ): ResponseEntity<AuthSessionResponse> {
        authRateLimitService.checkRefresh(clientFingerprint(request))
        return ResponseEntity.ok(authService.refreshSession(payload.refreshToken))
    }

    @PostMapping("/logout")
    fun logout(@Valid @RequestBody payload: RefreshTokenRequest): ResponseEntity<Void> {
        authService.logout(payload.refreshToken)
        return ResponseEntity.noContent().build()
    }

    @PostMapping("/register")
    fun register(
        @Valid @RequestBody payload: RegisterRequest,
        request: HttpServletRequest
    ): ResponseEntity<AuthSessionResponse> {
        authRateLimitService.checkRegister(clientFingerprint(request), payload.email)
        val userId = currentUserProvider.getUserIdOrThrow()
        return ResponseEntity.ok(authService.registerGuest(userId, payload))
    }
}



package privat.velohub.security

import io.jsonwebtoken.JwtException
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.http.HttpMethod
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Component
import org.springframework.web.servlet.HandlerInterceptor
import org.springframework.web.server.ResponseStatusException
import privat.velohub.service.AuthService
import privat.velohub.service.JwtService
import java.util.UUID

@Component
class JwtAuthInterceptor(
    private val jwtService: JwtService,
    private val authService: AuthService
) : HandlerInterceptor {

    override fun preHandle(request: HttpServletRequest, response: HttpServletResponse, handler: Any): Boolean {
        val path = request.requestURI
        if (!path.startsWith("/api/")) return true
        if (path == "/api/auth/guest-session") return true
        if (path == "/api/auth/login") return true
        if (path == "/api/auth/refresh") return true
        if (path == "/api/auth/logout") return true
        if (request.method.equals(HttpMethod.OPTIONS.name(), ignoreCase = true)) return true

        val authHeader = request.getHeader("Authorization")
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authorization Header fehlt")

        if (!authHeader.startsWith("Bearer ")) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Bearer-Token fehlt")
        }

        val token = authHeader.removePrefix("Bearer ").trim()
        if (token.isBlank()) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Bearer-Token fehlt")
        }

        try {
            val claims = jwtService.parseClaims(token)
            val userId = UUID.fromString(claims.subject)
            request.setAttribute(AuthContext.USER_ID_REQUEST_ATTRIBUTE, userId)
            authService.touchLastActive(userId)
            return true
        } catch (_: IllegalArgumentException) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token-Subject ungueltig")
        } catch (_: JwtException) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token ungueltig oder abgelaufen")
        }
    }
}



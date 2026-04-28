package privat.velohub.service

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException
import privat.velohub.config.AuthProperties
import java.time.Instant
import java.util.concurrent.ConcurrentHashMap

@Service
class AuthRateLimitService(
    private val authProperties: AuthProperties
) {
    private data class WindowCounter(var count: Int, var windowStartEpochMs: Long)

    private val counters = ConcurrentHashMap<String, WindowCounter>()

    fun checkGuestSession(clientFingerprint: String) {
        checkLimit("guest", clientFingerprint, authProperties.guestSessionRateLimit)
    }

    fun checkLogin(clientFingerprint: String, email: String) {
        checkLimit("login", "$clientFingerprint:${email.lowercase()}", authProperties.loginRateLimit)
    }

    fun checkRegister(clientFingerprint: String, email: String) {
        checkLimit("register", "$clientFingerprint:${email.lowercase()}", authProperties.registerRateLimit)
    }

    fun checkRefresh(clientFingerprint: String) {
        checkLimit("refresh", clientFingerprint, authProperties.refreshRateLimit)
    }

    private fun checkLimit(scope: String, key: String, limit: Int) {
        val nowMs = Instant.now().toEpochMilli()
        val windowMs = authProperties.rateLimitWindow.toMillis().coerceAtLeast(1)
        val fullKey = "$scope:$key"

        val current = counters.compute(fullKey) { _, existing ->
            if (existing == null || nowMs - existing.windowStartEpochMs >= windowMs) {
                WindowCounter(1, nowMs)
            } else {
                existing.count += 1
                existing
            }
        } ?: WindowCounter(1, nowMs)

        if (current.count > limit) {
            throw ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Zu viele Anfragen. Bitte spaeter erneut versuchen")
        }
    }
}


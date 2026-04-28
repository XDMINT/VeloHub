package privat.velohub.config

import org.springframework.boot.context.properties.ConfigurationProperties
import java.time.Duration

@ConfigurationProperties(prefix = "velohub.auth")
data class AuthProperties(
    var jwtSecret: String = "dev-only-change-this-secret",
    var jwtTtl: Duration = Duration.ofDays(30),
    var refreshTokenTtl: Duration = Duration.ofDays(90),
    var guestRetention: Duration = Duration.ofDays(30),
    var cleanupCron: String = "0 17 */6 * * *",
    var bcryptStrength: Int = 12,
    var guestSessionRateLimit: Int = 30,
    var loginRateLimit: Int = 20,
    var registerRateLimit: Int = 10,
    var refreshRateLimit: Int = 40,
    var rateLimitWindow: Duration = Duration.ofMinutes(1)
)


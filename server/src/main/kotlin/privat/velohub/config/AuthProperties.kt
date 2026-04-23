package privat.velohub.config

import org.springframework.boot.context.properties.ConfigurationProperties
import java.time.Duration

@ConfigurationProperties(prefix = "velohub.auth")
data class AuthProperties(
    var jwtSecret: String = "dev-only-change-this-secret",
    var jwtTtl: Duration = Duration.ofDays(30),
    var guestRetention: Duration = Duration.ofDays(30),
    var cleanupCron: String = "0 17 */6 * * *"
)


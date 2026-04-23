package privat.velohub.service

import io.jsonwebtoken.Claims
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.stereotype.Service
import privat.velohub.config.AuthProperties
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.time.Instant
import java.util.Date
import java.util.UUID
import javax.crypto.SecretKey

@Service
class JwtService(
    private val authProperties: AuthProperties
) {

    fun issueToken(userId: UUID, isRegistered: Boolean): String {
        val now = Instant.now()
        val expiresAt = now.plus(authProperties.jwtTtl)

        return Jwts.builder()
            .subject(userId.toString())
            .claim("registered", isRegistered)
            .issuedAt(Date.from(now))
            .expiration(Date.from(expiresAt))
            .signWith(signingKey())
            .compact()
    }

    fun parseClaims(token: String): Claims =
        Jwts.parser()
            .verifyWith(signingKey())
            .build()
            .parseSignedClaims(token)
            .payload

    private fun signingKey(): SecretKey {
        val secretBytes = authProperties.jwtSecret.toByteArray(StandardCharsets.UTF_8)
        val hashed = MessageDigest.getInstance("SHA-256").digest(secretBytes)
        return Keys.hmacShaKeyFor(hashed)
    }
}


package privat.velohub.service

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import privat.velohub.config.AuthProperties
import privat.velohub.entity.AuthRefreshToken
import privat.velohub.repository.AuthRefreshTokenRepository
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Instant
import java.util.Base64
import java.util.UUID

@Service
class RefreshTokenService(
    private val authRefreshTokenRepository: AuthRefreshTokenRepository,
    private val authProperties: AuthProperties
) {
    private val random = SecureRandom()

    @Transactional
    fun issueForUser(userId: UUID): String {
        val token = generateOpaqueToken()
        val now = Instant.now()
        val entity = AuthRefreshToken(
            userId = userId,
            tokenHash = hashToken(token),
            expiresAt = now.plus(authProperties.refreshTokenTtl),
            lastUsedAt = now
        )
        authRefreshTokenRepository.save(entity)
        return token
    }

    @Transactional
    fun rotate(refreshToken: String): UUID {
        val now = Instant.now()
        val current = authRefreshTokenRepository.findByTokenHashAndRevokedAtIsNull(hashToken(refreshToken))
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh-Token ungueltig")

        if (current.expiresAt.isBefore(now)) {
            current.revoke(now)
            authRefreshTokenRepository.save(current)
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh-Token abgelaufen")
        }

        current.revoke(now)
        current.markUsed(now)
        authRefreshTokenRepository.save(current)
        return current.userId
    }

    @Transactional
    fun revoke(refreshToken: String) {
        val token = authRefreshTokenRepository.findByTokenHashAndRevokedAtIsNull(hashToken(refreshToken)) ?: return
        token.revoke(Instant.now())
        authRefreshTokenRepository.save(token)
    }

    private fun generateOpaqueToken(): String {
        val bytes = ByteArray(48)
        random.nextBytes(bytes)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
    }

    private fun hashToken(token: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(token.toByteArray(StandardCharsets.UTF_8))
        return digest.joinToString(separator = "") { "%02x".format(it) }
    }
}


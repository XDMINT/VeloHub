package privat.velohub.service

import org.springframework.http.HttpStatus
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.data.domain.PageRequest
import org.springframework.data.repository.findByIdOrNull
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import privat.velohub.config.AuthProperties
import privat.velohub.dto.auth.AuthSessionResponse
import privat.velohub.dto.auth.LoginRequest
import privat.velohub.dto.auth.RegisterRequest
import privat.velohub.entity.UserAccount
import privat.velohub.repository.UserAccountRepository
import java.time.Instant
import java.util.UUID

@Service
class AuthService(
    private val userAccountRepository: UserAccountRepository,
    private val jwtService: JwtService,
    private val authProperties: AuthProperties,
    private val passwordEncoder: PasswordEncoder,
    private val refreshTokenService: RefreshTokenService
) {
    private val loginErrorMessage = "E-Mail oder Passwort ist ungueltig"
    private val cleanupBatchSize = 500

    @Transactional
    fun createGuestSession(): AuthSessionResponse {
        val user = UserAccount(id = UUID.randomUUID())
        val saved = userAccountRepository.save(user)
        val token = jwtService.issueToken(saved.id, isRegistered = false)
        val refreshToken = refreshTokenService.issueForUser(saved.id)

        return AuthSessionResponse(
            token = token,
            refreshToken = refreshToken,
            userId = saved.id,
            isRegistered = false
        )
    }

    @Transactional
    fun registerGuest(currentUserId: UUID, request: RegisterRequest): AuthSessionResponse {
        val user = userAccountRepository.findByIdOrNull(currentUserId)
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session ungueltig")

        val normalizedEmail = request.email.trim().lowercase()
        val existingByEmail = userAccountRepository.findByEmailIgnoreCase(normalizedEmail)
        if (existingByEmail != null && existingByEmail.id != currentUserId) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "E-Mail wird bereits verwendet")
        }

        if (!user.isGuest()) {
            if (!user.email.equals(normalizedEmail, ignoreCase = true)) {
                throw ResponseStatusException(HttpStatus.CONFLICT, "Account ist bereits registriert")
            }
        }

        return try {
            val encodedPassword = passwordEncoder.encode(request.password)
                ?: throw ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Passwort konnte nicht verarbeitet werden")

            user.register(
                normalizedEmail = normalizedEmail,
                passwordHash = encodedPassword
            )

            val saved = userAccountRepository.save(user)
            val token = jwtService.issueToken(saved.id, isRegistered = true)
            val refreshToken = refreshTokenService.issueForUser(saved.id)

            AuthSessionResponse(
                token = token,
                refreshToken = refreshToken,
                userId = saved.id,
                isRegistered = true
            )
        } catch (_: DataIntegrityViolationException) {
            // Handles concurrent registration attempts safely via DB uniqueness guarantees.
            throw ResponseStatusException(HttpStatus.CONFLICT, "E-Mail wird bereits verwendet")
        }
    }

    @Transactional
    fun login(request: LoginRequest): AuthSessionResponse {
        val normalizedEmail = request.email.trim().lowercase()
        val user = userAccountRepository.findByEmailIgnoreCase(normalizedEmail)
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, loginErrorMessage)

        val hash = user.passwordHash
        if (hash.isNullOrBlank() || !passwordEncoder.matches(request.password, hash)) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, loginErrorMessage)
        }

        if (user.registeredAt == null) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, loginErrorMessage)
        }

        userAccountRepository.touchLastActiveAt(user.id, Instant.now())
        val refreshToken = refreshTokenService.issueForUser(user.id)

        return AuthSessionResponse(
            token = jwtService.issueToken(user.id, isRegistered = true),
            refreshToken = refreshToken,
            userId = user.id,
            isRegistered = true
        )
    }

    @Transactional
    fun refreshSession(refreshToken: String): AuthSessionResponse {
        val userId = refreshTokenService.rotate(refreshToken)
        val user = userAccountRepository.findByIdOrNull(userId)
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session ungueltig")

        user.markActive()
        userAccountRepository.save(user)

        val isRegistered = !user.isGuest()
        val accessToken = jwtService.issueToken(user.id, isRegistered)
        val newRefreshToken = refreshTokenService.issueForUser(user.id)

        return AuthSessionResponse(
            token = accessToken,
            refreshToken = newRefreshToken,
            userId = user.id,
            isRegistered = isRegistered
        )
    }

    @Transactional
    fun logout(refreshToken: String) {
        refreshTokenService.revoke(refreshToken)
    }

    @Transactional
    fun touchLastActive(userId: UUID) {
        userAccountRepository.touchLastActiveAt(userId, Instant.now())
    }

    @Transactional
    fun deleteInactiveGuestAccounts(): Long {
        val cutoff = Instant.now().minus(authProperties.guestRetention)
        var deleted = 0L

        while (true) {
            val ids = userAccountRepository.findInactiveGuestIds(
                cutoff,
                PageRequest.of(0, cleanupBatchSize)
            )
            if (ids.isEmpty()) break
            deleted += userAccountRepository.deleteByIdIn(ids)
        }

        return deleted
    }
}



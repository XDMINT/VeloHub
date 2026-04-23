package privat.velohub.service

import org.springframework.http.HttpStatus
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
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
@Transactional
class AuthService(
    private val userAccountRepository: UserAccountRepository,
    private val jwtService: JwtService,
    private val authProperties: AuthProperties
) {
    private val passwordEncoder = BCryptPasswordEncoder()

    fun createGuestSession(): AuthSessionResponse {
        val user = UserAccount(id = UUID.randomUUID())
        val saved = userAccountRepository.save(user)
        val token = jwtService.issueToken(saved.id, isRegistered = false)

        return AuthSessionResponse(
            token = token,
            userId = saved.id,
            isRegistered = false
        )
    }

    fun registerGuest(currentUserId: UUID, request: RegisterRequest): AuthSessionResponse {
        val user = userAccountRepository.findById(currentUserId)
            .orElseThrow { ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session ungueltig") }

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

        user.email = normalizedEmail
        user.passwordHash = passwordEncoder.encode(request.password)
        user.registeredAt = user.registeredAt ?: Instant.now()
        user.lastActiveAt = Instant.now()

        val saved = userAccountRepository.save(user)
        val token = jwtService.issueToken(saved.id, isRegistered = true)

        return AuthSessionResponse(
            token = token,
            userId = saved.id,
            isRegistered = true
        )
    }

    fun login(request: LoginRequest): AuthSessionResponse {
        val normalizedEmail = request.email.trim().lowercase()
        val user = userAccountRepository.findByEmailIgnoreCase(normalizedEmail)
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-Mail oder Passwort ist ungueltig")

        val hash = user.passwordHash
        if (hash.isNullOrBlank() || !passwordEncoder.matches(request.password, hash)) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-Mail oder Passwort ist ungueltig")
        }

        if (user.registeredAt == null) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account ist nicht registriert")
        }

        user.lastActiveAt = Instant.now()
        val saved = userAccountRepository.save(user)

        return AuthSessionResponse(
            token = jwtService.issueToken(saved.id, isRegistered = true),
            userId = saved.id,
            isRegistered = true
        )
    }

    fun touchLastActive(userId: UUID) {
        userAccountRepository.touchLastActiveAt(userId, Instant.now())
    }

    fun deleteInactiveGuestAccounts(): Long {
        val cutoff = Instant.now().minus(authProperties.guestRetention)
        return userAccountRepository.deleteByRegisteredAtIsNullAndLastActiveAtBefore(cutoff)
    }
}



package privat.velohub.service

import io.mockk.every
import io.mockk.mockk
import io.mockk.clearMocks
import io.mockk.verify
import org.hamcrest.Matchers.containsString
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertNotNull
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import org.springframework.http.MediaType
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean
import org.springframework.web.server.ResponseStatusException
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import privat.velohub.config.AuthProperties
import privat.velohub.dto.auth.AuthSessionResponse
import privat.velohub.dto.auth.LoginRequest
import privat.velohub.dto.auth.RegisterRequest
import privat.velohub.entity.UserAccount
import privat.velohub.exception.GlobalExceptionHandler
import privat.velohub.repository.UserAccountRepository
import privat.velohub.security.CurrentUserProvider
import java.time.Duration
import java.time.Instant
import java.util.Optional
import java.util.UUID

class AuthServiceTest {

    private val userAccountRepository = mockk<UserAccountRepository>()
    private val jwtService = mockk<JwtService>()
    private val passwordEncoder = mockk<PasswordEncoder>()
    private val refreshTokenService = mockk<RefreshTokenService>()

    private val authService = AuthService(
        userAccountRepository = userAccountRepository,
        jwtService = jwtService,
        authProperties = AuthProperties(
            jwtSecret = "test-secret",
            jwtTtl = Duration.ofDays(30),
            refreshTokenTtl = Duration.ofDays(90),
            guestRetention = Duration.ofDays(30)
        ),
        passwordEncoder = passwordEncoder,
        refreshTokenService = refreshTokenService
    )

    @BeforeEach
    fun resetMocks() {
        clearMocks(userAccountRepository, jwtService, passwordEncoder, refreshTokenService)
    }

    @Test
    fun `createGuestSession creates guest and returns both tokens`() {
        every { userAccountRepository.save(any()) } answers { firstArg() }
        every { jwtService.issueToken(any(), false) } returns "access-token"
        every { refreshTokenService.issueForUser(any()) } returns "refresh-token"

        val response = authService.createGuestSession()

        assertEquals("access-token", response.token)
        assertEquals("refresh-token", response.refreshToken)
        assertEquals(false, response.isRegistered)
        assertNotNull(response.userId)
        verify(exactly = 1) { userAccountRepository.save(any()) }
        verify(exactly = 1) { jwtService.issueToken(response.userId, false) }
        verify(exactly = 1) { refreshTokenService.issueForUser(response.userId) }
    }

    @Test
    fun `registerGuest updates existing guest account`() {
        val userId = UUID.randomUUID()
        val user = UserAccount(id = userId)

        every { userAccountRepository.findById(userId) } returns Optional.of(user)
        every { userAccountRepository.findByEmailIgnoreCase("test@example.com") } returns null
        every { passwordEncoder.encode("StrongPassword123") } returns "hashed-password"
        every { userAccountRepository.save(user) } returns user
        every { jwtService.issueToken(userId, true) } returns "access-registered"
        every { refreshTokenService.issueForUser(userId) } returns "refresh-registered"

        val response = authService.registerGuest(
            currentUserId = userId,
            request = RegisterRequest(email = "  TeSt@Example.com  ", password = "StrongPassword123")
        )

        assertTrue(response.isRegistered)
        assertEquals("test@example.com", user.email)
        assertEquals("hashed-password", user.passwordHash)
        assertNotNull(user.registeredAt)
        assertNotNull(user.lastActiveAt)
        assertEquals("access-registered", response.token)
        assertEquals("refresh-registered", response.refreshToken)
    }

    @Test
    fun `registerGuest returns conflict for concurrent duplicate email insert`() {
        val userId = UUID.randomUUID()
        val user = UserAccount(id = userId)

        every { userAccountRepository.findById(userId) } returns Optional.of(user)
        every { userAccountRepository.findByEmailIgnoreCase(any()) } returns null
        every { passwordEncoder.encode(any()) } returns "hash"
        every { userAccountRepository.save(user) } throws DataIntegrityViolationException("duplicate key")

        val ex = assertThrows<ResponseStatusException> {
            authService.registerGuest(userId, RegisterRequest("user@example.com", "StrongPassword123"))
        }

        assertEquals(HttpStatus.CONFLICT, ex.statusCode)
    }

    @Test
    fun `login returns unified unauthorized message for unknown user`() {
        every { userAccountRepository.findByEmailIgnoreCase("missing@example.com") } returns null

        val ex = assertThrows<ResponseStatusException> {
            authService.login(LoginRequest(email = "missing@example.com", password = "password"))
        }

        assertEquals(HttpStatus.UNAUTHORIZED, ex.statusCode)
        assertEquals("E-Mail oder Passwort ist ungueltig", ex.reason)
    }

    @Test
    fun `login returns unified unauthorized message for wrong password`() {
        val userId = UUID.randomUUID()
        val user = UserAccount(id = userId).apply {
            email = "existing@example.com"
            passwordHash = "stored-hash"
            registeredAt = Instant.now()
        }

        every { userAccountRepository.findByEmailIgnoreCase("existing@example.com") } returns user
        every { passwordEncoder.matches("wrong-password", "stored-hash") } returns false

        val ex = assertThrows<ResponseStatusException> {
            authService.login(LoginRequest(email = "existing@example.com", password = "wrong-password"))
        }

        assertEquals(HttpStatus.UNAUTHORIZED, ex.statusCode)
        assertEquals("E-Mail oder Passwort ist ungueltig", ex.reason)
    }

    @Test
    fun `refreshSession rotates refresh token and issues new access token`() {
        val userId = UUID.randomUUID()
        val user = UserAccount(id = userId).apply {
            registeredAt = Instant.now()
        }

        every { refreshTokenService.rotate("valid-refresh") } returns userId
        every { userAccountRepository.findById(userId) } returns Optional.of(user)
        every { userAccountRepository.save(user) } returns user
        every { jwtService.issueToken(userId, true) } returns "new-access"
        every { refreshTokenService.issueForUser(userId) } returns "new-refresh"

        val response = authService.refreshSession("valid-refresh")

        assertEquals("new-access", response.token)
        assertEquals("new-refresh", response.refreshToken)
        assertEquals(userId, response.userId)
        assertTrue(response.isRegistered)
        verify { refreshTokenService.rotate("valid-refresh") }
        verify { refreshTokenService.issueForUser(userId) }
    }

    @Test
    fun `logout revokes refresh token`() {
        every { refreshTokenService.revoke("refresh-to-revoke") } returns Unit

        authService.logout("refresh-to-revoke")

        verify(exactly = 1) { refreshTokenService.revoke("refresh-to-revoke") }
    }

    @Test
    fun `deleteInactiveGuestAccounts deletes stale guests in batches`() {
        val idOne = UUID.randomUUID()
        val idTwo = UUID.randomUUID()

        every { userAccountRepository.findInactiveGuestIds(any(), any()) } returnsMany listOf(
            listOf(idOne, idTwo),
            emptyList()
        )
        every { userAccountRepository.deleteByIdIn(listOf(idOne, idTwo)) } returns 2

        val deleted = authService.deleteInactiveGuestAccounts()

        assertEquals(2L, deleted)
        verify(exactly = 2) { userAccountRepository.findInactiveGuestIds(any(), any()) }
        verify(exactly = 1) { userAccountRepository.deleteByIdIn(listOf(idOne, idTwo)) }
    }
}

class AuthControllerValidationTest {

    private val authService = mockk<AuthService>()
    private val currentUserProvider = mockk<CurrentUserProvider>()
    private val authRateLimitService = mockk<AuthRateLimitService>(relaxed = true)
    private val objectMapper = jacksonObjectMapper()

    private lateinit var mockMvc: MockMvc

    @BeforeEach
    fun setupMockMvc() {
        val controller = privat.velohub.controller.AuthController(
            authService = authService,
            currentUserProvider = currentUserProvider,
            authRateLimitService = authRateLimitService
        )
        val validator = LocalValidatorFactoryBean()
        validator.afterPropertiesSet()

        mockMvc = MockMvcBuilders
            .standaloneSetup(controller)
            .setControllerAdvice(GlobalExceptionHandler())
            .setValidator(validator)
            .build()

        clearMocks(authService, currentUserProvider, authRateLimitService)
    }

    @Test
    fun `login validation rejects invalid email`() {
        mockMvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"email":"invalid","password":"12345678"}""")
        )
            .andExpect(status().isBadRequest)
            .andExpect(jsonPath("$.message", containsString("email")))

        verify(exactly = 0) { authService.login(any()) }
    }

    @Test
    fun `refresh validation rejects blank token`() {
        mockMvc.perform(
            post("/api/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"refreshToken":"   "}""")
        )
            .andExpect(status().isBadRequest)
            .andExpect(jsonPath("$.message", containsString("refreshToken")))

        verify(exactly = 0) { authService.refreshSession(any()) }
    }

    @Test
    fun `register validation rejects too short password`() {
        mockMvc.perform(
            post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"email":"user@example.com","password":"123"}""")
        )
            .andExpect(status().isBadRequest)
            .andExpect(jsonPath("$.message", containsString("password")))

        verify(exactly = 0) { currentUserProvider.getUserIdOrThrow() }
        verify(exactly = 0) { authService.registerGuest(any(), any()) }
    }

    @Test
    fun `login endpoint returns session for valid payload`() {
        val userId = UUID.randomUUID()
        val response = AuthSessionResponse(
            token = "access-token",
            refreshToken = "refresh-token",
            userId = userId,
            isRegistered = true
        )
        every { authService.login(any()) } returns response

        mockMvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(mapOf("email" to "user@example.com", "password" to "StrongPassword123")))
        )
            .andExpect(status().isOk)
            .andExpect(jsonPath("$.token").value("access-token"))
            .andExpect(jsonPath("$.refreshToken").value("refresh-token"))
            .andExpect(jsonPath("$.registered").value(true))

        verify(exactly = 1) { authRateLimitService.checkLogin(any(), "user@example.com") }
        verify(exactly = 1) { authService.login(any()) }
    }
}





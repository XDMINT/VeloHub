package privat.velohub.service

import org.junit.jupiter.api.Assertions.assertDoesNotThrow
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException
import privat.velohub.config.AuthProperties
import java.time.Duration

class AuthRateLimitServiceTest {

	@Test
	fun `allows requests within configured guest session limit`() {
		val service = AuthRateLimitService(
			AuthProperties(
				guestSessionRateLimit = 2,
				loginRateLimit = 2,
				registerRateLimit = 2,
				refreshRateLimit = 2,
				rateLimitWindow = Duration.ofSeconds(1)
			)
		)

		assertDoesNotThrow { service.checkGuestSession("127.0.0.1") }
		assertDoesNotThrow { service.checkGuestSession("127.0.0.1") }
	}

	@Test
	fun `throws too many requests when limit is exceeded`() {
		val service = AuthRateLimitService(
			AuthProperties(
				guestSessionRateLimit = 2,
				rateLimitWindow = Duration.ofSeconds(1)
			)
		)

		service.checkGuestSession("127.0.0.1")
		service.checkGuestSession("127.0.0.1")

		val ex = assertThrows<ResponseStatusException> {
			service.checkGuestSession("127.0.0.1")
		}

		assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.statusCode)
	}

	@Test
	fun `login limits are isolated per email key`() {
		val service = AuthRateLimitService(
			AuthProperties(
				loginRateLimit = 1,
				rateLimitWindow = Duration.ofSeconds(1)
			)
		)

		assertDoesNotThrow { service.checkLogin("127.0.0.1", "one@example.com") }
		assertDoesNotThrow { service.checkLogin("127.0.0.1", "two@example.com") }

		val ex = assertThrows<ResponseStatusException> {
			service.checkLogin("127.0.0.1", "one@example.com")
		}

		assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.statusCode)
	}

	@Test
	fun `window reset allows new requests after time window elapses`() {
		val service = AuthRateLimitService(
			AuthProperties(
				refreshRateLimit = 1,
				rateLimitWindow = Duration.ofMillis(75)
			)
		)

		service.checkRefresh("127.0.0.1")
		assertThrows<ResponseStatusException> {
			service.checkRefresh("127.0.0.1")
		}

		Thread.sleep(120)

		assertDoesNotThrow { service.checkRefresh("127.0.0.1") }
	}
}


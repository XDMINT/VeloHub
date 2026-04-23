package privat.velohub.service

import org.slf4j.LoggerFactory
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Service

@Service
class GuestCleanupService(
    private val authService: AuthService
) {
    private val log = LoggerFactory.getLogger(GuestCleanupService::class.java)

    @Scheduled(cron = "\${velohub.auth.cleanup-cron:0 17 */6 * * *}")
    fun cleanupInactiveGuests() {
        val deleted = authService.deleteInactiveGuestAccounts()
        if (deleted > 0) {
            log.info("DSGVO-Cleanup: {} inaktive Gast-Accounts geloescht", deleted)
        }
    }
}


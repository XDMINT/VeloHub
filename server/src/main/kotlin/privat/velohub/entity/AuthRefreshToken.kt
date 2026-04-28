package privat.velohub.entity

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.PrePersist
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "auth_refresh_tokens")
class AuthRefreshToken(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @Column(nullable = false)
    var userId: UUID,

    @Column(nullable = false, unique = true, length = 128)
    var tokenHash: String,

    @Column(nullable = false)
    var expiresAt: Instant,

    @Column(nullable = false, updatable = false)
    var createdAt: Instant? = null,

    @Column(nullable = false)
    var lastUsedAt: Instant? = null,

    @Column
    var revokedAt: Instant? = null
) {

    @PrePersist
    fun prePersist() {
        val now = Instant.now()
        if (createdAt == null) createdAt = now
        if (lastUsedAt == null) lastUsedAt = now
    }

    fun revoke(now: Instant = Instant.now()) {
        revokedAt = now
    }

    fun markUsed(now: Instant = Instant.now()) {
        lastUsedAt = now
    }
}


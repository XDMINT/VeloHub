package privat.velohub.entity

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.PrePersist
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "user_accounts")
class UserAccount(
    @Id
    val id: UUID,

    @Column(unique = true)
    var email: String? = null,

    @Column(columnDefinition = "TEXT")
    var passwordHash: String? = null,

    @Column(nullable = false, updatable = false)
    var createdAt: Instant? = null,

    @Column(nullable = false)
    var lastActiveAt: Instant? = null,

    @Column
    var registeredAt: Instant? = null
) {

    @PrePersist
    fun prePersist() {
        val now = Instant.now()
        if (createdAt == null) createdAt = now
        if (lastActiveAt == null) lastActiveAt = now
    }

    fun isGuest(): Boolean = registeredAt == null

    fun register(normalizedEmail: String, passwordHash: String, now: Instant = Instant.now()) {
        email = normalizedEmail
        this.passwordHash = passwordHash
        registeredAt = registeredAt ?: now
        lastActiveAt = now
    }

    fun markActive(now: Instant = Instant.now()) {
        lastActiveAt = now
    }
}


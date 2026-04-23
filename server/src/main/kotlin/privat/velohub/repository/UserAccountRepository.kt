package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import privat.velohub.entity.UserAccount
import java.time.Instant
import java.util.UUID

@Repository
interface UserAccountRepository : JpaRepository<UserAccount, UUID> {

    fun existsByEmailIgnoreCase(email: String): Boolean

    fun findByEmailIgnoreCase(email: String): UserAccount?

    fun deleteByRegisteredAtIsNullAndLastActiveAtBefore(cutoff: Instant): Long

    @Modifying
    @Query("update UserAccount u set u.lastActiveAt = :lastActiveAt where u.id = :userId")
    fun touchLastActiveAt(
        @Param("userId") userId: UUID,
        @Param("lastActiveAt") lastActiveAt: Instant
    ): Int
}


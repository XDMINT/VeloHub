package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import privat.velohub.entity.UserAccount
import org.springframework.transaction.annotation.Transactional
import org.springframework.data.domain.Pageable
import java.time.Instant
import java.util.UUID

@Repository
interface UserAccountRepository : JpaRepository<UserAccount, UUID> {
    fun findByEmailIgnoreCase(email: String): UserAccount?

    @Query(
        """
        select u.id
        from UserAccount u
        where u.registeredAt is null and u.lastActiveAt < :cutoff
        order by u.lastActiveAt asc
        """
    )
    fun findInactiveGuestIds(
        @Param("cutoff") cutoff: Instant,
        pageable: Pageable
    ): List<UUID>

    @Modifying
    @Transactional
    @Query("delete from UserAccount u where u.id in :ids")
    fun deleteByIdIn(@Param("ids") ids: List<UUID>): Int

    @Modifying
    @Query("update UserAccount u set u.lastActiveAt = :lastActiveAt where u.id = :userId")
    fun touchLastActiveAt(
        @Param("userId") userId: UUID,
        @Param("lastActiveAt") lastActiveAt: Instant
    ): Int
}


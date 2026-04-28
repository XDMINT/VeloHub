package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import privat.velohub.entity.AuthRefreshToken
import java.time.Instant
import java.util.UUID

@Repository
interface AuthRefreshTokenRepository : JpaRepository<AuthRefreshToken, UUID> {

    fun findByTokenHashAndRevokedAtIsNull(tokenHash: String): AuthRefreshToken?

    @Modifying
    @Query(
        """
        update AuthRefreshToken t
        set t.revokedAt = :now
        where t.userId = :userId and t.revokedAt is null
        """
    )
    fun revokeAllActiveByUserId(
        @Param("userId") userId: UUID,
        @Param("now") now: Instant
    ): Int
}


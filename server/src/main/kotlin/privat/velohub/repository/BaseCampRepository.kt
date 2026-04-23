package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import privat.velohub.entity.BaseCamp
import java.util.*

@Repository
interface BaseCampRepository : JpaRepository<BaseCamp, UUID> {

    fun findByTripIdOrderByOrderIndexAsc(tripId: UUID): List<BaseCamp>

    fun findByTripIdAndTripOwnerIdOrderByOrderIndexAsc(tripId: UUID, ownerId: UUID): List<BaseCamp>

    fun findByIdAndTripOwnerId(baseCampId: UUID, ownerId: UUID): BaseCamp?

    fun existsByIdAndTripOwnerId(baseCampId: UUID, ownerId: UUID): Boolean

    fun countByTripId(tripId: UUID): Int
}


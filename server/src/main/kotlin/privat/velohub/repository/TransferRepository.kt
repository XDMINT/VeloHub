package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import privat.velohub.entity.Transfer
import java.util.*

@Repository
interface TransferRepository : JpaRepository<Transfer, UUID> {

    fun findByTripIdOrderByFromCampOrderIndexAsc(tripId: UUID): List<Transfer>

    fun findByTripIdAndTripOwnerIdOrderByFromCampOrderIndexAsc(tripId: UUID, ownerId: UUID): List<Transfer>

    fun findByTripId(tripId: UUID): List<Transfer>

    fun findByTripIdAndTripOwnerId(tripId: UUID, ownerId: UUID): List<Transfer>

    fun findByIdAndTripOwnerId(transferId: UUID, ownerId: UUID): Transfer?

    fun existsByIdAndTripOwnerId(transferId: UUID, ownerId: UUID): Boolean

    fun deleteByTripId(tripId: UUID)

    fun deleteByTripIdAndTripOwnerId(tripId: UUID, ownerId: UUID)

    fun deleteByFromCampIdOrToCampId(fromCampId: UUID, toCampId: UUID)
}


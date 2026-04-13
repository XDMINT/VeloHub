package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import privat.velohub.entity.Transfer
import java.util.*

@Repository
interface TransferRepository : JpaRepository<Transfer, UUID> {

    fun findByTripIdOrderByFromCampOrderIndexAsc(tripId: UUID): List<Transfer>

    fun findByTripId(tripId: UUID): List<Transfer>

    fun deleteByTripId(tripId: UUID)

    fun deleteByFromCampIdOrToCampId(fromCampId: UUID, toCampId: UUID)
}


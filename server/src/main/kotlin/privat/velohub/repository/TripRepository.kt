package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import privat.velohub.entity.Trip
import java.util.*

@Repository
interface TripRepository : JpaRepository<Trip, UUID> {

	fun findAllByOwnerIdOrderByCreatedAtDesc(ownerId: UUID): List<Trip>

	fun findByIdAndOwnerId(id: UUID, ownerId: UUID): Trip?
}


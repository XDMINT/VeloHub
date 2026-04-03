package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import privat.velohub.entity.Accommodation
import java.util.*

@Repository
interface AccommodationRepository : JpaRepository<Accommodation, UUID> {

    fun findByBaseCampIdOrderByCheckInDateAsc(baseCampId: UUID): List<Accommodation>
}

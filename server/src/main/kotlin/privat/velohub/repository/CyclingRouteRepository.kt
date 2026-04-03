package privat.velohub.repository

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import privat.velohub.entity.CyclingRoute
import java.time.LocalDate
import java.util.*

@Repository
interface CyclingRouteRepository : JpaRepository<CyclingRoute, UUID> {

    fun findByBaseCampIdOrderByOrderIndexAsc(baseCampId: UUID): List<CyclingRoute>

    fun findByBaseCampId(baseCampId: UUID): List<CyclingRoute>

    fun findByBaseCampIdAndScheduledDateOrderByOrderIndexAsc(baseCampId: UUID, scheduledDate: LocalDate): List<CyclingRoute>

    fun countByBaseCampId(baseCampId: UUID): Int

    /** Alle Routen eines Trips (über die BaseCamp → Trip-Beziehung) */
    fun findByBaseCampTripId(tripId: UUID): List<CyclingRoute>
}

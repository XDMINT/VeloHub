package privat.velohub.entity

import jakarta.persistence.*
import org.locationtech.jts.geom.LineString
import java.time.LocalDate
import java.util.*

@Entity
@Table(name = "transfers")
class Transfer(

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    var trip: Trip,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "from_camp_id", nullable = false)
    var fromCamp: BaseCamp,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "to_camp_id", nullable = false)
    var toCamp: BaseCamp,

    @Column(nullable = false)
    var distanceKm: Double,

    @Column(nullable = false)
    var durationMinutes: Int,

    @Column(columnDefinition = "geometry(LineString,4326)")
    var routeGeom: LineString? = null,

    /**
     * Geplantes Datum des Transfers.
     * Muss auf den letzten Aufenthaltstag des fromCamp (= departureDate - 1) oder
     * einen früheren Tag fallen. Wenn null, wird automatisch der letzte Aufenthaltstag verwendet.
     */
    @Column
    var scheduledDate: LocalDate? = null
)


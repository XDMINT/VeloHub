package privat.velohub.entity

import jakarta.persistence.*
import org.locationtech.jts.geom.LineString
import java.time.LocalDate
import java.util.*

@Entity
@Table(name = "cycling_routes")
class CyclingRoute(

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "base_camp_id", nullable = false)
    var baseCamp: BaseCamp,

    @Column(nullable = false)
    var name: String,

    @Column(nullable = false)
    var distanceMeters: Double,

    @Column(nullable = false)
    var elevationGain: Double,

    @Column(columnDefinition = "geometry(LineString,4326)", nullable = false)
    var trackGeom: LineString,

    /** Reihenfolge der Tour innerhalb des BaseCamps */
    @Column(nullable = false)
    var orderIndex: Int = 0,

    /** An welchem Tag die Tour geplant ist (muss im Aufenthaltszeitraum des BaseCamps liegen) */
    @Column
    var scheduledDate: LocalDate? = null
)

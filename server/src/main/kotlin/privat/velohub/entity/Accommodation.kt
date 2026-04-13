package privat.velohub.entity

import jakarta.persistence.*
import org.locationtech.jts.geom.Point
import java.time.LocalDate
import java.util.*

@Entity
@Table(name = "accommodations")
class Accommodation(

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "base_camp_id", nullable = false)
    var baseCamp: BaseCamp,

    @Column(nullable = false)
    var name: String,

    @Column(columnDefinition = "geometry(Point,4326)", nullable = false)
    var location: Point,

    @Column
    var bookingUrl: String? = null,

    /** Eincheckdatum – muss inner halb des BaseCamp-Aufenthalts liegen */
    @Column(nullable = false)
    var checkInDate: LocalDate,

    /** Auscheckdatum – muss nach checkInDate und innerhalb des BaseCamp-Aufenthalts liegen */
    @Column(nullable = false)
    var checkOutDate: LocalDate
)

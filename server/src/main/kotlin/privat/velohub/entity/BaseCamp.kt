package privat.velohub.entity

import jakarta.persistence.*
import org.locationtech.jts.geom.Point
import java.time.LocalDate
import java.util.*

@Entity
@Table(name = "base_camps")
class BaseCamp(

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    var trip: Trip,

    @Column(nullable = false)
    var name: String,

    @Column(columnDefinition = "geometry(Point,4326)", nullable = false)
    var location: Point,

    @Column(nullable = false)
    var arrivalDate: LocalDate,

    @Column(nullable = false)
    var departureDate: LocalDate,

    @Column(nullable = false)
    var orderIndex: Int,

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "base_camp_rest_days", joinColumns = [JoinColumn(name = "base_camp_id")])
    val restDays: MutableList<RestDayEntry> = mutableListOf(),

    @OneToMany(mappedBy = "baseCamp", cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("checkInDate ASC")
    val accommodations: MutableList<Accommodation> = mutableListOf(),

    @OneToMany(mappedBy = "baseCamp", cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("orderIndex ASC")
    val cyclingRoutes: MutableList<CyclingRoute> = mutableListOf()
)


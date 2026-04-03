package privat.velohub.entity

import jakarta.persistence.*
import java.time.Instant
import java.util.*

@Entity
@Table(name = "trips")
class Trip(

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @Column(nullable = false)
    var name: String,

    @Column(columnDefinition = "TEXT")
    var description: String? = null,

    // Hibernate 7: @CreationTimestamp setzt den Wert erst beim SQL-Flush (nach save()),
    // was zu NPE in TripMapper.toResponse führt. Stattdessen wird Instant.now() direkt gesetzt.
    @Column(nullable = false, updatable = false)
    val createdAt: Instant = Instant.now(),

    @OneToMany(mappedBy = "trip", cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("orderIndex ASC")
    val baseCamps: MutableList<BaseCamp> = mutableListOf(),

    @OneToMany(mappedBy = "trip", cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.LAZY)
    val transfers: MutableList<Transfer> = mutableListOf()
)


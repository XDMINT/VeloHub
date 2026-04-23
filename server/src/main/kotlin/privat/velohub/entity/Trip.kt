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

    @Column(nullable = false)
    var ownerId: UUID,

    @Column(columnDefinition = "TEXT")
    var description: String? = null,

    // Legacy-safe: in manchen Alt-Datensätzen kann createdAt fehlen.
    // Der Wert wird vor Persist gesetzt und beim Mapping defensiv behandelt.
    @Column(nullable = false, updatable = false)
    var createdAt: Instant? = null,

    @OneToMany(mappedBy = "trip", cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("orderIndex ASC")
    val baseCamps: MutableList<BaseCamp> = mutableListOf(),

    @OneToMany(mappedBy = "trip", cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.LAZY)
    val transfers: MutableList<Transfer> = mutableListOf()
) {

    @PrePersist
    fun prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now()
        }
    }
}


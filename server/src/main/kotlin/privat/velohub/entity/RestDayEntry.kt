package privat.velohub.entity

import jakarta.persistence.Column
import jakarta.persistence.Embeddable
import java.time.LocalDate

@Embeddable
class RestDayEntry(
    @field:Column(name = "rest_date", nullable = false)
    var date: LocalDate = LocalDate.now(),

    @field:Column(name = "order_index", nullable = false)
    var orderIndex: Int = 0
)

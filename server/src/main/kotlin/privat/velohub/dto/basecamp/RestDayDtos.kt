package privat.velohub.dto.basecamp

import java.time.LocalDate

data class RestDayItem(
    val date: LocalDate,
    val orderIndex: Int
)

data class RestDayReorderItem(
    val date: LocalDate,
    val orderIndex: Int
)

data class BaseCampReorderItem(
    val id: java.util.UUID,
    val orderIndex: Int
)


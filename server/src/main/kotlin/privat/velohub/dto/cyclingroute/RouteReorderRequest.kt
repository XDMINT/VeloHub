package privat.velohub.dto.cyclingroute

import java.util.UUID

data class RouteReorderItem(
    val id: UUID,
    val orderIndex: Int
)

data class RouteReorderRequest(
    val items: List<RouteReorderItem>
)


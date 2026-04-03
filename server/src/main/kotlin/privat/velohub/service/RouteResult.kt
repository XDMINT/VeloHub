package privat.velohub.service

import org.locationtech.jts.geom.LineString

data class RouteResult(
    val distanceKm: Double,
    val durationMinutes: Int,
    val geometry: LineString
)


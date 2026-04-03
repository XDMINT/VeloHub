package privat.velohub.dto.basecamp

import java.util.*

/**
 * Aggregierte Statistiken aller Sternfahrten eines BaseCamps.
 * Wird vom Frontend für die Sidebar-Anzeige verwendet.
 */
data class BaseCampStatsResponse(
    val baseCampId: UUID,
    val baseCampName: String,
    val routeCount: Int,
    val totalDistanceMeters: Double,
    val totalElevationGain: Double,
    /** Längste Einzeltour in Metern, null wenn keine Touren vorhanden */
    val longestRouteMeters: Double?,
    /** Höchste Höhenmeter einer Einzeltour, null wenn keine Touren vorhanden */
    val maxElevationGain: Double?
)


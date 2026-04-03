package privat.velohub.dto.cyclingroute

import java.util.*

/**
 * Ein einzelner Punkt im Höhenprofil einer Sternfahrt.
 *
 * Für die Frontend-Nutzung:
 * - `distanceMeters` + `elevation` → X/Y-Achse des Höhenprofil-Charts
 * - `longitude` + `latitude`       → Marker-Position auf der Mapbox-Karte beim Hover
 * - `gradePct`                      → Einfärbung der Steigungsintensität im Chart
 */
data class ElevationPoint(
    /** Kumulative Distanz vom Startpunkt in Metern */
    val distanceMeters: Double,
    /** Höhe über NN in Metern (null wenn GPX keine Höhendaten enthielt) */
    val elevation: Double?,
    val longitude: Double,
    val latitude: Double,
    /**
     * Steigung zum nächsten Punkt in Prozent (positiv = Anstieg, negativ = Abfahrt).
     * Null beim letzten Punkt oder wenn keine Höhendaten vorhanden.
     */
    val gradePct: Double?
)

data class ElevationProfileResponse(
    val routeId: UUID,
    val routeName: String,
    val totalDistanceMeters: Double,
    /** true wenn der GPX-Track Höhendaten (<ele>) enthielt */
    val hasElevationData: Boolean,
    val points: List<ElevationPoint>
)


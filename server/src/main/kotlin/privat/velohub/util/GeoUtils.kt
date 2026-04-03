package privat.velohub.util

import kotlin.math.*

object GeoUtils {

    private const val EARTH_RADIUS_M = 6_371_000.0

    /**
     * Berechnet die Distanz zwischen zwei GPS-Koordinaten in Metern (Haversine-Formel).
     */
    fun haversineDistance(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2).pow(2) +
                cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2).pow(2)
        return EARTH_RADIUS_M * 2 * atan2(sqrt(a), sqrt(1 - a))
    }

    /**
     * Berechnet die Steigung in Prozent zwischen zwei Punkten.
     * @param elevationDiffM Höhendifferenz in Metern (positiv = Anstieg)
     * @param horizontalDistM Horizontale Distanz in Metern
     */
    fun gradePct(elevationDiffM: Double, horizontalDistM: Double): Double? {
        if (horizontalDistM < 0.1) return null
        return (elevationDiffM / horizontalDistM) * 100.0
    }
}


package privat.velohub.service

import org.locationtech.jts.geom.*
import org.locationtech.jts.simplify.DouglasPeuckerSimplifier
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import org.w3c.dom.Element
import privat.velohub.exception.InvalidOperationException
import privat.velohub.util.GeoUtils
import javax.xml.parsers.DocumentBuilderFactory

@Service
class GpxService {

    private val log = LoggerFactory.getLogger(GpxService::class.java)
    private val geometryFactory = GeometryFactory(PrecisionModel(), 4326)

    companion object {
        /**
         * Douglas-Peucker Toleranz in Grad (≈ 5.5 Meter auf Meereshöhe).
         * Reduziert einen typischen Rennrad-Track (5.000 Punkte) auf ~300–500 Punkte
         * ohne sichtbaren Qualitätsverlust auf der Karte.
         */
        private const val SIMPLIFICATION_TOLERANCE = 0.00005

        private const val MIN_TRACK_POINTS = 2
        private const val EARTH_RADIUS_M = 6_371_000.0
    }

    data class GpxParseResult(
        val name: String?,
        val distanceMeters: Double,
        val elevationGain: Double,
        val trackGeom: LineString,
        val originalPointCount: Int,
        val simplifiedPointCount: Int
    )

    /** Entfernt bekannte generische Prefixe (z. B. von Komoot-Exporten) */
    private fun stripGenericGpxPrefix(name: String): String? {
        val genericPrefixes = listOf("gpx download", "gpx export", "komoot gpx")
        val lower = name.lowercase()
        for (prefix in genericPrefixes) {
            if (lower.startsWith(prefix)) {
                val stripped = name.substring(prefix.length).trimStart(' ', '-', '–', ':', '_')
                return stripped.ifBlank { null }
            }
        }
        return name.ifBlank { null }
    }

    /**
     * Parst eine GPX-Datei und gibt ein optimiertes Ergebnis zurück.
     *
     * Unterstützte Formate:
     * - `<trk>` + `<trkpt>` (Standard-GPS-Track)
     * - `<rte>` + `<rtept>` (Route, Fallback)
     *
     * Verarbeitung:
     * 1. XML-Parsing (namespace-agnostisch)
     * 2. Haversine-Distanzberechnung zwischen allen Punkten
     * 3. Aufsummierung positiver Höhenmeter (Elevation Gain)
     * 4. Douglas-Peucker-Vereinfachung (JTS built-in)
     */
    fun parse(file: MultipartFile): GpxParseResult {
        if (file.isEmpty) {
            throw InvalidOperationException("GPX-Datei ist leer")
        }

        val contentType = file.contentType ?: ""
        val originalFilename = file.originalFilename ?: ""
        val isGpxByExtension = originalFilename.lowercase().endsWith(".gpx")
        val isXmlContent = contentType.contains("xml", ignoreCase = true)
            || contentType.contains("gpx", ignoreCase = true)
            || contentType == "application/octet-stream"

        if (!isGpxByExtension && !isXmlContent) {
            throw InvalidOperationException(
                "Ungültiger Dateityp '$contentType'. Erwartet wird eine .gpx-Datei."
            )
        }

        val doc = try {
            val factory = DocumentBuilderFactory.newInstance().apply {
                isNamespaceAware = false   // ignoriert GPX-Namespaces verschiedener Quellen
                isValidating = false
            }
            factory.newDocumentBuilder().parse(file.inputStream)
        } catch (e: Exception) {
            throw InvalidOperationException("GPX-Datei konnte nicht geparst werden: ${e.message}")
        }

        doc.documentElement.normalize()

        // Track-Name: <trk><name> bevorzugt (enthält echten Tournamen),
        // dann <metadata><name>, dann erstes <name> – jeweils ohne generische Prefixe
        val trkName = (doc.getElementsByTagName("trk").item(0) as? Element)
            ?.getElementsByTagName("name")?.item(0)?.textContent?.trim()
        val metaName = (doc.getElementsByTagName("metadata").item(0) as? Element)
            ?.getElementsByTagName("name")?.item(0)?.textContent?.trim()
        val rawName = trkName?.takeIf { it.isNotBlank() }
            ?: metaName?.takeIf { it.isNotBlank() }
            ?: doc.getElementsByTagName("name").item(0)?.textContent?.trim()
        val gpxName = rawName?.let { stripGenericGpxPrefix(it) }

        // Punkte-Quelle ermitteln: <trkpt> bevorzugt, <rtept> als Fallback
        var pointNodes = doc.getElementsByTagName("trkpt")
        if (pointNodes.length == 0) {
            log.debug("Keine <trkpt>-Elemente gefunden, versuche <rtept> als Fallback")
            pointNodes = doc.getElementsByTagName("rtept")
        }

        if (pointNodes.length < MIN_TRACK_POINTS) {
            throw InvalidOperationException(
                "GPX enthält zu wenige Trackpunkte (${pointNodes.length} gefunden, " +
                "Minimum: $MIN_TRACK_POINTS). Stelle sicher, dass die Datei einen aufgezeichneten Track enthält."
            )
        }

        // Punkte einlesen
        data class RawPoint(val lat: Double, val lon: Double, val ele: Double?)

        val rawPoints = mutableListOf<RawPoint>()
        for (i in 0 until pointNodes.length) {
            val elem = pointNodes.item(i) as Element
            val lat = elem.getAttribute("lat").toDoubleOrNull()
                ?: throw InvalidOperationException("Ungültiger Breitengrad bei Trackpunkt $i")
            val lon = elem.getAttribute("lon").toDoubleOrNull()
                ?: throw InvalidOperationException("Ungültiger Längengrad bei Trackpunkt $i")
            val ele = elem.getElementsByTagName("ele").item(0)?.textContent?.trim()?.toDoubleOrNull()
            rawPoints.add(RawPoint(lat, lon, ele))
        }

        // --- Distanz-Berechnung (Haversine) ---
        var distanceMeters = 0.0
        for (i in 1 until rawPoints.size) {
            distanceMeters += GeoUtils.haversineDistance(
                rawPoints[i - 1].lat, rawPoints[i - 1].lon,
                rawPoints[i].lat,     rawPoints[i].lon
            )
        }

        // --- Höhenmeter positiv (nur Anstiege) ---
        var elevationGain = 0.0
        for (i in 1 until rawPoints.size) {
            val prevEle = rawPoints[i - 1].ele
            val currEle = rawPoints[i].ele
            if (prevEle != null && currEle != null) {
                val diff = currEle - prevEle
                if (diff > 0) elevationGain += diff
            }
        }

        // --- JTS LineString erstellen (mit Z-Koordinate wenn Höhendaten vorhanden) ---
        val hasElevation = rawPoints.any { it.ele != null }
        val coordinates = rawPoints.map { p ->
            if (hasElevation) Coordinate(p.lon, p.lat, p.ele ?: Double.NaN)
            else Coordinate(p.lon, p.lat)
        }.toTypedArray()

        val lineString = geometryFactory.createLineString(coordinates)
        val originalCount = lineString.numPoints

        // --- Douglas-Peucker Vereinfachung ---
        val simplified = DouglasPeuckerSimplifier.simplify(lineString, SIMPLIFICATION_TOLERANCE) as LineString
        val simplifiedCount = simplified.numPoints

        log.info(
            "GPX '{}' geparst: {} → {} Punkte ({:.0f}% reduziert), {:.2f} km, {:.0f} Hm",
            gpxName ?: originalFilename,
            originalCount,
            simplifiedCount,
            (1.0 - simplifiedCount.toDouble() / originalCount) * 100,
            distanceMeters / 1000.0,
            elevationGain
        )

        return GpxParseResult(
            name = gpxName,
            distanceMeters = distanceMeters,
            elevationGain = elevationGain,
            trackGeom = simplified,
            originalPointCount = originalCount,
            simplifiedPointCount = simplifiedCount
        )
    }

}





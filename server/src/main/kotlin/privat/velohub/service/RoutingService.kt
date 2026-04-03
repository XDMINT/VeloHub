package privat.velohub.service

import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import org.locationtech.jts.geom.Coordinate
import org.locationtech.jts.geom.GeometryFactory
import org.locationtech.jts.geom.Point
import org.locationtech.jts.geom.PrecisionModel
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient
import org.springframework.web.client.RestClientException
import privat.velohub.exception.InvalidOperationException

@Service
class RoutingService(
    private val orsRestClient: RestClient
) {
    private val log = LoggerFactory.getLogger(RoutingService::class.java)
    private val geometryFactory = GeometryFactory(PrecisionModel(), 4326)

    // ---- ORS API Request / Response DTOs (intern) ----

    private data class OrsRequest(val coordinates: List<List<Double>>)

    @JsonIgnoreProperties(ignoreUnknown = true)
    private data class OrsResponse(val features: List<OrsFeature>)

    @JsonIgnoreProperties(ignoreUnknown = true)
    private data class OrsFeature(val geometry: OrsGeometry, val properties: OrsProperties)

    @JsonIgnoreProperties(ignoreUnknown = true)
    private data class OrsGeometry(val coordinates: List<List<Double>>)

    @JsonIgnoreProperties(ignoreUnknown = true)
    private data class OrsProperties(val summary: OrsSummary)

    @JsonIgnoreProperties(ignoreUnknown = true)
    private data class OrsSummary(
        val distance: Double,   // Meter
        val duration: Double    // Sekunden
    )

    // ---- Public API ----

    /**
     * Berechnet die Autoroute zwischen zwei geografischen Punkten via OpenRouteService.
     * @param from Startpunkt (JTS Point, SRID 4326)
     * @param to   Zielpunkt  (JTS Point, SRID 4326)
     * @return RouteResult mit Distanz, Dauer und LineString-Geometrie
     * @throws InvalidOperationException bei Routing-Fehler
     */
    fun calculateRoute(from: Point, to: Point): RouteResult {
        log.info("Berechne Route von [{}, {}] nach [{}, {}]", from.x, from.y, to.x, to.y)

        val requestBody = OrsRequest(
            coordinates = listOf(
                listOf(from.x, from.y),
                listOf(to.x, to.y)
            )
        )

        val response = try {
            orsRestClient.post()
                .uri("/v2/directions/driving-car/geojson")
                .body(requestBody)
                .retrieve()
                .body(OrsResponse::class.java)
                ?: throw InvalidOperationException("Routing-API lieferte keine Antwort")
        } catch (e: InvalidOperationException) {
            throw e
        } catch (e: RestClientException) {
            log.error("ORS-Routing-Anfrage fehlgeschlagen: {}", e.message)
            throw InvalidOperationException(
                "Routing-Service nicht erreichbar. Prüfe den ORS API-Key und die Verbindung. Details: ${e.message}"
            )
        }

        val feature = response.features.firstOrNull()
            ?: throw InvalidOperationException("ORS hat keine Route zurückgegeben")

        val coords = feature.geometry.coordinates
            .map { Coordinate(it[0], it[1]) }
            .toTypedArray()

        val lineString = geometryFactory.createLineString(coords)

        val distanceKm = feature.properties.summary.distance / 1000.0
        val durationMinutes = (feature.properties.summary.duration / 60).toInt()

        log.info("Route berechnet: {:.1f} km, {} min", distanceKm, durationMinutes)

        return RouteResult(
            distanceKm = distanceKm,
            durationMinutes = durationMinutes,
            geometry = lineString
        )
    }
}


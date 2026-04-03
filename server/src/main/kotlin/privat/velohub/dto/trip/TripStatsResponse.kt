package privat.velohub.dto.trip

import java.time.LocalDate
import java.util.*

/**
 * Aggregierte Gesamtstatistiken eines Trips.
 *
 * Wird aus allen BaseCamps, CyclingRoutes und Transfers berechnet (read-only, kein eigener Datensatz).
 * Das Frontend nutzt dies für die Übersichtsseite und die Sidebar.
 */
data class TripStatsResponse(
    val tripId: UUID,
    val tripName: String,

    // --- Zeitliche Übersicht ---
    /** Erster Tag des Trips (Ankunft am ersten BaseCamp) */
    val startDate: LocalDate?,
    /** Letzter Tag des Trips (Abreise aus dem letzten BaseCamp) */
    val endDate: LocalDate?,
    /** Gesamtdauer in Tagen (inkl. An-/Abreisetag) */
    val totalDays: Int,

    // --- Tagestypen ---
    /** Tage an denen mindestens eine Tour geplant ist */
    val cyclingDays: Int,
    /** Tage ohne geplante Aktivität */
    val restDays: Int,
    /** Tage an denen ein Auto-Transfer stattfindet */
    val transferDays: Int,

    // --- Rad-Statistiken ---
    /** Gesamtanzahl aller Sternfahrten */
    val totalCyclingRoutes: Int,
    /** Gesamtdistanz aller Radtouren in Metern */
    val totalCyclingDistanceMeters: Double,
    /** Gesamthöhenmeter (positiv) aller Radtouren */
    val totalCyclingElevationGain: Double,
    /** Durchschnittliche km pro Radtag, null wenn keine Radtage */
    val avgCyclingDistancePerDayMeters: Double?,
    /** Längste Einzeltour in Metern, null wenn keine Touren */
    val longestRouteMeters: Double?,
    /** Tour mit den meisten Höhenmetern, null wenn keine Touren */
    val maxElevationGainRoute: Double?,

    // --- Auto-Statistiken ---
    /** Anzahl der Transfers */
    val totalTransfers: Int,
    /** Gesamtdistanz aller Auto-Transfers in km */
    val totalCarDistanceKm: Double,
    /** Gesamtfahrzeit aller Auto-Transfers in Minuten */
    val totalCarDurationMinutes: Int,

    // --- BaseCamp-Übersicht ---
    /** Anzahl der BaseCamps */
    val totalBaseCamps: Int
)


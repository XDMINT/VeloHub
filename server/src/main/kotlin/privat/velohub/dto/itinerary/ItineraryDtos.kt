package privat.velohub.dto.itinerary

import privat.velohub.dto.geometry.PointDto
import java.time.LocalDate
import java.util.*

/**
 * Vollständiger Reiseplan eines Trips – Tag-für-Tag-Ablauf.
 */
data class ItineraryResponse(
    val tripId: UUID,
    val tripName: String,
    val startDate: LocalDate,
    val endDate: LocalDate,
    val totalDays: Int,
    val days: List<ItineraryDayResponse>
)

/**
 * Ein einzelner Tag im Reiseplan.
 */
data class ItineraryDayResponse(
    val date: LocalDate,
    /** Laufender Tag (1-basiert) */
    val dayNumber: Int,
    val baseCampId: UUID,
    val baseCampName: String,
    /** Unterkunft für diese Nacht (null wenn keine hinterlegt) */
    val accommodation: AccommodationSummary?,
    /** Geordnete Liste der Aktivitäten an diesem Tag */
    val entries: List<ItineraryEntryResponse>
)

/**
 * Eine einzelne Aktivität im Tagesplan.
 */
data class ItineraryEntryResponse(
    val type: ItineraryEntryType,
    /** Sortierreihenfolge innerhalb des Tages */
    val orderIndex: Int,
    /** Nur bei CYCLING befüllt */
    val cycling: CyclingRouteSummary?,
    /** Nur bei TRANSFER_DEPARTURE / TRANSFER_ARRIVAL befüllt */
    val transfer: TransferSummary?
)

enum class ItineraryEntryType {
    /** Sternfahrt mit dem Rennrad */
    CYCLING,
    /** Abfahrt mit dem Auto zum nächsten BaseCamp */
    TRANSFER_DEPARTURE,
    /** Ankunft mit dem Auto vom vorherigen BaseCamp */
    TRANSFER_ARRIVAL,
    /** Keine Aktivität geplant */
    REST_DAY
}

// --- Leichtgewichtige Zusammenfassungen (ohne Geometrien) ---

data class CyclingRouteSummary(
    val routeId: UUID,
    val name: String,
    val distanceMeters: Double,
    val elevationGain: Double
)

data class TransferSummary(
    val transferId: UUID,
    val fromCampName: String,
    val toCampName: String,
    val distanceKm: Double,
    val durationMinutes: Int
)

data class AccommodationSummary(
    val accommodationId: UUID,
    val name: String,
    val location: PointDto,
    val bookingUrl: String?
)


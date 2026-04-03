package privat.velohub.dto.cyclingroute

import privat.velohub.dto.geometry.LineStringDto
import java.time.LocalDate
import java.util.*

data class CyclingRouteResponse(
    val id: UUID,
    val baseCampId: UUID,
    val name: String,
    val distanceMeters: Double,
    val elevationGain: Double,
    val trackGeom: LineStringDto,
    val orderIndex: Int,
    val scheduledDate: LocalDate?,
    /** Nur bei GPX-Import befüllt */
    val gpxImportInfo: GpxImportInfo? = null
)

data class GpxImportInfo(
    val originalPointCount: Int,
    val simplifiedPointCount: Int
)

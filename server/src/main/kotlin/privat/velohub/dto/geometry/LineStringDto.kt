package privat.velohub.dto.geometry

data class CoordinateDto(
    val longitude: Double,
    val latitude: Double
)

data class LineStringDto(
    val coordinates: List<CoordinateDto>
)


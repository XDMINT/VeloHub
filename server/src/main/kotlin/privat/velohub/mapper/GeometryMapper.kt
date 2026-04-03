package privat.velohub.mapper

import org.locationtech.jts.geom.*
import privat.velohub.dto.geometry.CoordinateDto
import privat.velohub.dto.geometry.LineStringDto
import privat.velohub.dto.geometry.PointDto

object GeometryMapper {

    private val geometryFactory = GeometryFactory(PrecisionModel(), 4326)

    fun toPoint(dto: PointDto): Point =
        geometryFactory.createPoint(Coordinate(dto.longitude, dto.latitude))

    fun toPointDto(point: Point): PointDto =
        PointDto(longitude = point.x, latitude = point.y)

    fun toLineString(dto: LineStringDto): LineString {
        val coordinates = dto.coordinates.map { Coordinate(it.longitude, it.latitude) }.toTypedArray()
        return geometryFactory.createLineString(coordinates)
    }

    fun toLineStringDto(lineString: LineString): LineStringDto {
        val coordinates = lineString.coordinates.map {
            CoordinateDto(longitude = it.x, latitude = it.y)
        }
        return LineStringDto(coordinates)
    }
}


export interface PointDto {
  longitude: number
  latitude: number
}

export interface CoordinateDto {
  longitude: number
  latitude: number
}

export interface LineStringDto {
  coordinates: CoordinateDto[]
}


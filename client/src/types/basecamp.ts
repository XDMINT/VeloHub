import type { PointDto } from './geometry'

export interface RestDayItem {
  date: string
  orderIndex: number
}

export interface BaseCampCreateRequest {
  name: string
  location: PointDto
  arrivalDate: string
  departureDate: string
  orderIndex?: number | null
}

export interface BaseCampUpdateRequest {
  name: string
  location: PointDto
  arrivalDate: string
  departureDate: string
  orderIndex: number
}

export interface BaseCampResponse {
  id: string
  tripId: string
  name: string
  location: PointDto
  arrivalDate: string
  departureDate: string
  orderIndex: number
  restDays: RestDayItem[]
}

export interface BaseCampStatsResponse {
  baseCampId: string
  baseCampName: string
  routeCount: number
  totalDistanceMeters: number
  totalElevationGain: number
  longestRouteMeters: number | null
  maxElevationGain: number | null
}


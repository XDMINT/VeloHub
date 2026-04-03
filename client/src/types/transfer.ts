import type { LineStringDto } from './geometry'

export interface TransferCreateRequest {
  fromCampId: string
  toCampId: string
  distanceKm?: number | null
  durationMinutes?: number | null
  routeGeom?: LineStringDto | null
  scheduledDate?: string | null
}

export interface TransferUpdateRequest {
  distanceKm: number
  durationMinutes: number
  routeGeom?: LineStringDto | null
  scheduledDate?: string | null
}

export interface TransferResponse {
  id: string
  tripId: string
  fromCampId: string
  toCampId: string
  distanceKm: number
  durationMinutes: number
  routeGeom: LineStringDto | null
  scheduledDate: string | null
}


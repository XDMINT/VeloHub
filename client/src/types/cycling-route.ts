import type { LineStringDto } from './geometry'

export interface CyclingRouteCreateRequest {
  name: string
  distanceMeters: number
  elevationGain: number
  trackGeom: LineStringDto
  orderIndex?: number | null
  scheduledDate?: string | null
}

export interface CyclingRouteUpdateRequest {
  name: string
  distanceMeters: number
  elevationGain: number
  trackGeom: LineStringDto
  orderIndex: number
  scheduledDate?: string | null
}

export interface GpxImportInfo {
  originalPointCount: number
  simplifiedPointCount: number
}

export interface CyclingRouteResponse {
  id: string
  baseCampId: string
  name: string
  distanceMeters: number
  elevationGain: number
  trackGeom: LineStringDto
  orderIndex: number
  scheduledDate: string | null
  gpxImportInfo: GpxImportInfo | null
}

export interface ElevationPoint {
  distanceMeters: number
  elevation: number | null
  longitude: number
  latitude: number
  gradePct: number | null
}

export interface ElevationProfileResponse {
  routeId: string
  routeName: string
  totalDistanceMeters: number
  hasElevationData: boolean
  points: ElevationPoint[]
}


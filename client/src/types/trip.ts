export interface TripCreateRequest {
  name: string
  description?: string | null
}

export interface TripUpdateRequest {
  name: string
  description?: string | null
}

export interface TripResponse {
  id: string
  name: string
  description: string | null
  createdAt: string
}

export interface TripStatsResponse {
  tripId: string
  tripName: string
  startDate: string | null
  endDate: string | null
  totalDays: number
  cyclingDays: number
  restDays: number
  transferDays: number
  totalCyclingRoutes: number
  totalCyclingDistanceMeters: number
  totalCyclingElevationGain: number
  avgCyclingDistancePerDayMeters: number | null
  longestRouteMeters: number | null
  maxElevationGainRoute: number | null
  totalTransfers: number
  totalCarDistanceKm: number
  totalCarDurationMinutes: number
  totalBaseCamps: number
}


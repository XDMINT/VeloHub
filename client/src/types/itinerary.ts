import type { PointDto } from './geometry'

export type ItineraryEntryType =
  | 'CYCLING'
  | 'TRANSFER_DEPARTURE'
  | 'TRANSFER_ARRIVAL'
  | 'REST_DAY'

export interface CyclingRouteSummary {
  routeId: string
  name: string
  distanceMeters: number
  elevationGain: number
}

export interface TransferSummary {
  transferId: string
  fromCampName: string
  toCampName: string
  distanceKm: number
  durationMinutes: number
}

export interface AccommodationSummary {
  accommodationId: string
  name: string
  location: PointDto
  bookingUrl: string | null
}

export interface ItineraryEntryResponse {
  type: ItineraryEntryType
  orderIndex: number
  cycling: CyclingRouteSummary | null
  transfer: TransferSummary | null
}

export interface ItineraryDayResponse {
  date: string
  dayNumber: number
  baseCampId: string
  baseCampName: string
  accommodation: AccommodationSummary | null
  entries: ItineraryEntryResponse[]
}

export interface ItineraryResponse {
  tripId: string
  tripName: string
  startDate: string
  endDate: string
  totalDays: number
  days: ItineraryDayResponse[]
}


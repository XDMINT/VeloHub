import type { PointDto } from './geometry'

export interface AccommodationCreateRequest {
  name: string
  location: PointDto
  bookingUrl?: string | null
  checkInDate: string
  checkOutDate: string
}

export interface AccommodationUpdateRequest {
  name: string
  location: PointDto
  bookingUrl?: string | null
  checkInDate: string
  checkOutDate: string
}

export interface AccommodationResponse {
  id: string
  baseCampId: string
  name: string
  location: PointDto
  bookingUrl: string | null
  checkInDate: string
  checkOutDate: string
}


import api from './axios'
import type { ItineraryResponse } from '@/types/itinerary'

export const itineraryApi = {
  get: (tripId: string) =>
    api
      .get<ItineraryResponse>(`/trips/${tripId}/itinerary`)
      .then((r) => r.data),
}


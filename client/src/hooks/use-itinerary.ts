import { useQuery } from '@tanstack/react-query'
import { itineraryApi } from '@/api/itinerary'
import { itineraryKeys } from '@/lib/query-keys'

export function useItinerary(tripId: string | null) {
  return useQuery({
    queryKey: itineraryKeys.detail(tripId!),
    queryFn: () => itineraryApi.get(tripId!),
    enabled: !!tripId,
    staleTime: 60_000,
  })
}


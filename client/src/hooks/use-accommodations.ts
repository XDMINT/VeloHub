import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accommodationsApi } from '@/api/accommodations'
import { accommodationKeys, itineraryKeys } from '@/lib/query-keys'
import type {
  AccommodationCreateRequest,
  AccommodationUpdateRequest,
} from '@/types/accommodation'

export function useAccommodations(
  tripId: string | null,
  baseCampId: string | null
) {
  return useQuery({
    queryKey: accommodationKeys.list(tripId!, baseCampId!),
    queryFn: () => accommodationsApi.getAll(tripId!, baseCampId!),
    enabled: !!tripId && !!baseCampId,
  })
}

export function useCreateAccommodation(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: AccommodationCreateRequest) =>
      accommodationsApi.create(tripId, baseCampId, data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: accommodationKeys.list(tripId, baseCampId),
      })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useUpdateAccommodation(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: AccommodationUpdateRequest
    }) => accommodationsApi.update(tripId, baseCampId, id, data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: accommodationKeys.list(tripId, baseCampId),
      })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useDeleteAccommodation(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      accommodationsApi.delete(tripId, baseCampId, id),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: accommodationKeys.list(tripId, baseCampId),
      })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}


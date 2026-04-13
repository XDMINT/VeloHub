import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { tripsApi } from '@/api/trips'
import { tripKeys } from '@/lib/query-keys'
import type { TripCreateRequest, TripUpdateRequest } from '@/types/trip'

export function useTrips() {
  return useQuery({
    queryKey: tripKeys.all,
    queryFn: tripsApi.getAll,
    staleTime: 5 * 60_000,
  })
}

export function useTrip(id: string | null) {
  return useQuery({
    queryKey: tripKeys.detail(id!),
    queryFn: () => tripsApi.getById(id!),
    enabled: !!id,
    staleTime: 2 * 60_000,
  })
}

export function useTripStats(id: string | null) {
  return useQuery({
    queryKey: tripKeys.stats(id!),
    queryFn: () => tripsApi.getStats(id!),
    enabled: !!id,
    staleTime: 45_000,
  })
}

export function useCreateTrip() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TripCreateRequest) => tripsApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: tripKeys.all }),
  })
}

export function useUpdateTrip() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TripUpdateRequest }) =>
      tripsApi.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: tripKeys.all })
      qc.invalidateQueries({ queryKey: tripKeys.detail(id) })
    },
  })
}

export function useDeleteTrip() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => tripsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: tripKeys.all }),
  })
}


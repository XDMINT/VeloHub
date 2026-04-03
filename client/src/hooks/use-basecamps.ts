import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { basecampsApi } from '@/api/basecamps'
import { basecampKeys, itineraryKeys, tripKeys } from '@/lib/query-keys'
import type {
  BaseCampCreateRequest,
  BaseCampUpdateRequest,
} from '@/types/basecamp'

export function useBaseCamps(tripId: string | null) {
  return useQuery({
    queryKey: basecampKeys.list(tripId!),
    queryFn: () => basecampsApi.getAll(tripId!),
    enabled: !!tripId,
  })
}

export function useBaseCamp(tripId: string | null, id: string | null) {
  return useQuery({
    queryKey: basecampKeys.detail(tripId!, id!),
    queryFn: () => basecampsApi.getById(tripId!, id!),
    enabled: !!tripId && !!id,
  })
}

export function useBaseCampStats(tripId: string | null, id: string | null) {
  return useQuery({
    queryKey: basecampKeys.stats(tripId!, id!),
    queryFn: () => basecampsApi.getStats(tripId!, id!),
    enabled: !!tripId && !!id,
  })
}

export function useCreateBaseCamp(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: BaseCampCreateRequest) =>
      basecampsApi.create(tripId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useUpdateBaseCamp(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: BaseCampUpdateRequest }) =>
      basecampsApi.update(tripId, id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useDeleteBaseCamp(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => basecampsApi.delete(tripId, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}


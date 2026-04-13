import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { basecampsApi } from '@/api/basecamps'
import { basecampKeys, itineraryKeys, transferKeys, tripKeys } from '@/lib/query-keys'
import type {
  BaseCampCreateRequest,
  BaseCampUpdateRequest,
} from '@/types/basecamp'

export function useBaseCamps(tripId: string | null) {
  return useQuery({
    queryKey: basecampKeys.list(tripId!),
    queryFn: () => basecampsApi.getAll(tripId!),
    enabled: !!tripId,
    staleTime: 2 * 60_000,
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
    onSuccess: (_, deletedId) => {
      // Alle Sub-Queries des gelöschten Camps sofort aus dem Cache entfernen
      // (Routen, Stats, Details) → RouteLayerForCamp gibt null zurück
      // und MapLibre räumt Source+Layer ab bevor das Component unmountet.
      qc.removeQueries({
        queryKey: basecampKeys.detail(tripId, deletedId),
        exact: false,
      })
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: transferKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useAddRestDay(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ baseCampId, date }: { baseCampId: string; date: string }) =>
      basecampsApi.addRestDay(tripId, baseCampId, date),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useRemoveRestDay(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ baseCampId, date }: { baseCampId: string; date: string }) =>
      basecampsApi.removeRestDay(tripId, baseCampId, date),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useReorderRestDays(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      baseCampId,
      items,
    }: {
      baseCampId: string
      items: { date: string; orderIndex: number }[]
    }) => basecampsApi.reorderRestDays(tripId, baseCampId, items),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useReorderBaseCamps(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (items: { id: string; orderIndex: number }[]) =>
      basecampsApi.reorderBaseCamps(tripId, items),
    onMutate: async (items) => {
      await qc.cancelQueries({ queryKey: basecampKeys.list(tripId) })
      const previous = qc.getQueryData(basecampKeys.list(tripId))

      qc.setQueryData(basecampKeys.list(tripId), (old: unknown) => {
        if (!Array.isArray(old)) return old
        const byId = new Map(items.map((it) => [it.id, it.orderIndex]))
        return old.map((camp) => {
          if (!camp || typeof camp !== 'object' || !(camp as { id?: string }).id) return camp
          const id = (camp as { id: string }).id
          const nextOrder = byId.get(id)
          if (nextOrder === undefined) return camp
          return { ...camp, orderIndex: nextOrder }
        })
      })

      return { previous }
    },
    onError: (_err, _items, ctx) => {
      if (ctx?.previous) {
        qc.setQueryData(basecampKeys.list(tripId), ctx.previous)
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: basecampKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
    },
  })
}


import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { transfersApi } from '@/api/transfers'
import { itineraryKeys, transferKeys, tripKeys } from '@/lib/query-keys'
import type { TransferCreateRequest, TransferUpdateRequest } from '@/types/transfer'

export function useTransfers(tripId: string | null) {
  return useQuery({
    queryKey: transferKeys.list(tripId!),
    queryFn: () => transfersApi.getAll(tripId!),
    enabled: !!tripId,
    staleTime: 2 * 60_000,
  })
}

export function useCreateTransfer(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TransferCreateRequest) =>
      transfersApi.create(tripId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: transferKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useRecalculateTransfer(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => transfersApi.recalculate(tripId, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: transferKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useUpdateTransfer(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TransferUpdateRequest }) =>
      transfersApi.update(tripId, id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: transferKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}

export function useDeleteTransfer(tripId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => transfersApi.delete(tripId, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: transferKeys.list(tripId) })
      qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
      qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
    },
  })
}


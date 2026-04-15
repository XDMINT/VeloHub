import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { transfersApi } from '@/api/transfers'
import { transferKeys, tripKeys, itineraryKeys } from '@/lib/query-keys'
import { useAppStore } from '@/stores/app-store'
import type { BaseCampResponse } from '@/types/basecamp'
import type { TransferResponse } from '@/types/transfer'

interface Params {
  tripId: string | null
  baseCamps: BaseCampResponse[] | undefined
  transfers: TransferResponse[] | undefined
}

export function useTransferSync({ tripId, baseCamps, transfers }: Params) {
  const queryClient = useQueryClient()
  const creatingRef = useRef(new Set<string>())
  const deletingRef = useRef(new Set<string>())
  const debounceRef = useRef<number | null>(null)

  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current)
      debounceRef.current = null
    }

    if (!tripId || !baseCamps || !transfers || baseCamps.length < 2) return

    debounceRef.current = window.setTimeout(() => {
      const sorted = [...baseCamps].sort((a, b) => a.orderIndex - b.orderIndex)
      const desiredPairKeys = new Set<string>()

      for (let i = 0; i < sorted.length - 1; i++) {
        const from = sorted[i]!
        const to = sorted[i + 1]!
        const key = `${from.id}→${to.id}`
        desiredPairKeys.add(key)

        const exists = transfers.some(
          (t) => t.fromCampId === from.id && t.toCampId === to.id,
        )
        if (exists || creatingRef.current.has(key)) continue

        creatingRef.current.add(key)
        const scheduledDate = from.departureDate

        transfersApi
          .create(tripId, { fromCampId: from.id, toCampId: to.id, scheduledDate })
          .then(() => {
            creatingRef.current.delete(key)
            queryClient.invalidateQueries({ queryKey: transferKeys.list(tripId) })
            queryClient.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
            queryClient.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
          })
          .catch(() => {
            creatingRef.current.delete(key)
          })
      }

      for (const transfer of transfers) {
        const pairKey = `${transfer.fromCampId}→${transfer.toCampId}`
        if (desiredPairKeys.has(pairKey) || deletingRef.current.has(transfer.id)) continue

        deletingRef.current.add(transfer.id)
        transfersApi
          .delete(tripId, transfer.id)
          .then(() => {
            deletingRef.current.delete(transfer.id)
            queryClient.invalidateQueries({ queryKey: transferKeys.list(tripId) })
            queryClient.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
            queryClient.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })

            if (useAppStore.getState().selectedTransferId === transfer.id) {
              useAppStore.getState().selectTransfer(null)
            }
          })
          .catch(() => {
            deletingRef.current.delete(transfer.id)
          })
      }
    }, 700)

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current)
        debounceRef.current = null
      }
    }
  }, [tripId, baseCamps, transfers, queryClient])
}


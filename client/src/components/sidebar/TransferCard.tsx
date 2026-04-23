import { Car, RotateCw, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/app-store'
import { useDeleteTransfer, useRecalculateTransfer } from '@/hooks/use-transfers'
import { formatDistanceKm, formatDuration, formatDateShort } from '@/lib/format'
import type { TransferResponse } from '@/types/transfer'

interface Props {
  transfer?: TransferResponse
  tripId: string
}

export function TransferCard({ transfer, tripId }: Props) {
  const recalculate = useRecalculateTransfer(tripId)
  const deleteTransfer = useDeleteTransfer(tripId)
  const selectedTransferId = useAppStore((s) => s.selectedTransferId)
  const selectTransfer = useAppStore((s) => s.selectTransfer)

  const isSelected = !!transfer && selectedTransferId === transfer.id

  // ── Loading-State ────────────────────────────────────────────────────────
  if (!transfer) {
    return (
      <div className="flex items-center gap-2 px-2 py-0.5">
        <div className="flex flex-col items-center w-5 shrink-0">
          <div className="w-px h-2 bg-border" />
          <Loader2 className="h-3 w-3 text-muted-foreground/40 animate-spin" />
          <div className="w-px h-2 bg-border" />
        </div>
        <div className="flex-1 rounded-md bg-muted/40 px-2.5 py-1.5">
          <span className="text-xs text-muted-foreground/60">Route wird berechnet…</span>
        </div>
      </div>
    )
  }

  // ── Transfer vorhanden ───────────────────────────────────────────────────
  return (
    <div className="flex items-center gap-2 px-2 py-0.5">
      {/* Connector */}
      <div className="flex flex-col items-center w-5 shrink-0">
        <div className="w-px h-2 bg-border" />
        <Car className={`h-3 w-3 ${isSelected ? 'text-blue-500' : 'text-blue-400'}`} />
        <div className="w-px h-2 bg-border" />
      </div>

      {/* Info-Row – klickbar zum Hervorheben auf der Karte */}
      <div
        className={`flex-1 min-w-0 flex items-center justify-between rounded-md border px-2.5 py-1.5 cursor-pointer transition-all ${
          isSelected
            ? 'border-blue-400 bg-blue-100/80 dark:bg-blue-900/40 shadow-sm'
            : 'border-blue-200/50 dark:border-blue-800/30 bg-blue-50/60 dark:bg-blue-950/20 hover:border-blue-300 hover:bg-blue-100/50'
        }`}
        onClick={() => selectTransfer(isSelected ? null : transfer.id)}
      >
        <div className="min-w-0 flex items-center gap-1.5 text-xs text-muted-foreground overflow-hidden whitespace-nowrap text-ellipsis">
          <span className={isSelected ? 'text-foreground font-medium' : ''}>
            {formatDistanceKm(transfer.distanceKm)}
          </span>
          <span className="opacity-30">·</span>
          <span className={isSelected ? 'text-foreground font-medium' : ''}>
            {formatDuration(transfer.durationMinutes)}
          </span>
          {transfer.scheduledDate && (
            <>
              <span className="opacity-30">·</span>
              <span>{formatDateShort(transfer.scheduledDate)}</span>
            </>
          )}
          {!transfer.routeGeom && (
            <span className="text-amber-500 text-[10px] ml-1">Keine Route</span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0 ml-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 text-muted-foreground/50 hover:text-foreground"
            title="Route neu berechnen"
            disabled={recalculate.isPending}
            onClick={(e) => { e.stopPropagation(); recalculate.mutate(transfer.id) }}
          >
            <RotateCw className={`h-2.5 w-2.5 ${recalculate.isPending ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 text-muted-foreground/50 hover:text-destructive"
            title="Transfer löschen"
            disabled={deleteTransfer.isPending}
            onClick={(e) => { e.stopPropagation(); if (confirm('Transfer löschen?')) deleteTransfer.mutate(transfer.id) }}
          >
            <X className="h-2.5 w-2.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}


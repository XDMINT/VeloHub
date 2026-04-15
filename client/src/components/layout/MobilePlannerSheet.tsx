import { Fragment, useEffect, useState } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import { MapPin, Plus, X } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useUIStore } from '@/stores/ui-store'
import { useBaseCamps, useReorderBaseCamps } from '@/hooks/use-basecamps'
import { useTransfers } from '@/hooks/use-transfers'
import { useTransferSync } from '@/hooks/use-transfer-sync'
import { Button } from '@/components/ui/button'
import { TripSelector } from '@/components/sidebar/TripSelector'
import { BaseCampCard } from '@/components/sidebar/BaseCampCard'
import { TransferCard } from '@/components/sidebar/TransferCard'
import { GpxDropzone } from '@/components/sidebar/GpxDropzone'

type UploadFeedback = { type: 'info' | 'error' | 'success'; text: string } | null

export function MobilePlannerSheet() {
  const tripId = useAppStore((s) => s.activeTripId)
  const open = useUIStore((s) => s.mobilePlannerOpen)
  const setOpen = useUIStore((s) => s.setMobilePlannerOpen)
  const openCreateCampDialog = useUIStore((s) => s.openCreateCampDialog)
  const { data: baseCamps, isLoading } = useBaseCamps(tripId)
  const { data: transfers } = useTransfers(tripId)
  const reorderBaseCamps = useReorderBaseCamps(tripId ?? '')
  const [uploadFeedback, setUploadFeedback] = useState<UploadFeedback>(null)

  useTransferSync({ tripId, baseCamps, transfers })

  useEffect(() => {
    if (!uploadFeedback) return
    const timer = window.setTimeout(() => setUploadFeedback(null), 2200)
    return () => window.clearTimeout(timer)
  }, [uploadFeedback])

  const sortedCamps = baseCamps
    ? [...baseCamps].sort((a, b) => a.orderIndex - b.orderIndex)
    : []

  const moveBaseCampByOffset = (campId: string, offset: -1 | 1) => {
    const oldIdx = sortedCamps.findIndex((c) => c.id === campId)
    if (oldIdx === -1) return
    const newIdx = oldIdx + offset
    if (newIdx < 0 || newIdx >= sortedCamps.length) return

    const reordered = arrayMove(sortedCamps, oldIdx, newIdx)
    const startIndex = reordered.length > 0 ? Math.min(...reordered.map((c) => c.orderIndex)) : 0
    reorderBaseCamps.mutate(
      reordered.map((c, i) => ({ id: c.id, orderIndex: startIndex + i }))
    )
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 md:hidden bg-black/35" onClick={() => setOpen(false)} />
      )}

      {open && (
        <div className="fixed inset-x-0 bottom-0 z-40 md:hidden bg-background border-t rounded-t-2xl shadow-2xl max-h-[78dvh] flex flex-col">
          <div className="flex justify-center pt-2">
            <div className="h-1.5 w-12 rounded-full bg-muted-foreground/20" />
          </div>

          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{tripId ? 'Planung' : 'Kein Trip ausgewählt'}</p>
              <p className="text-xs text-muted-foreground">BaseCamps, Touren, Transfers und Upload</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Fixed controls row (like Reiseplan tab behavior: header fixed, body scrollable) */}
          <div className="px-3 py-2 border-b flex items-center justify-between gap-2">
            <TripSelector />
            <div className="flex items-center gap-0.5">
              {tripId && (
                <GpxDropzone mode="button" onFeedbackChange={setUploadFeedback} />
              )}
              {tripId && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={openCreateCampDialog}
                  title="Neues BaseCamp erstellen"
                >
                  <div className="relative">
                    <MapPin className="h-4 w-4" />
                    <Plus className="h-2.5 w-2.5 absolute -top-1 -right-1 text-primary" />
                  </div>
                </Button>
              )}
            </div>
          </div>

          {uploadFeedback && (
            <div className="px-3 pt-1">
              <p
                className={`text-[11px] ${
                  uploadFeedback.type === 'error'
                    ? 'text-destructive'
                    : uploadFeedback.type === 'success'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-muted-foreground'
                }`}
                aria-live="polite"
              >
                {uploadFeedback.text}
              </p>
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
            <div className="py-2 space-y-1">
              {isLoading && (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
                  ))}
                </div>
              )}

              {!isLoading && !tripId && (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  <p className="font-medium mb-1">Willkommen bei VeloHub 🚴</p>
                  <p>Erstelle oben einen neuen Trip,</p>
                  <p>um loszuplanen.</p>
                </div>
              )}

              {baseCamps && baseCamps.length === 0 && tripId && (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  <p className="font-medium mb-1">Noch keine BaseCamps</p>
                  <p>Doppelklicke auf die Karte,</p>
                  <p>um ein BaseCamp zu erstellen.</p>
                </div>
              )}

              {sortedCamps.map((camp, i) => {
                const nextCamp = sortedCamps[i + 1]
                const transfer = nextCamp
                  ? transfers?.find((t) => t.fromCampId === camp.id && t.toCampId === nextCamp.id)
                  : undefined

                const showConnector = !!nextCamp && !!transfer

                return (
                  <Fragment key={camp.id}>
                    <BaseCampCard
                      camp={camp}
                      index={i}
                      isMobile={true}
                      totalCount={sortedCamps.length}
                      isReordering={reorderBaseCamps.isPending}
                      onMoveUp={() => moveBaseCampByOffset(camp.id, -1)}
                      onMoveDown={() => moveBaseCampByOffset(camp.id, 1)}
                    />
                    {showConnector && <TransferCard transfer={transfer} tripId={tripId!} />}
                  </Fragment>
                )
              })}

            </div>
          </div>
        </div>
      )}
    </>
  )
}


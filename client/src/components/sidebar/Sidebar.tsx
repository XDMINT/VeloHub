import { Fragment, useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAppStore } from '@/stores/app-store'
import { useBaseCamps, useReorderBaseCamps } from '@/hooks/use-basecamps'
import { useTransfers } from '@/hooks/use-transfers'
import { BaseCampCard } from './BaseCampCard'
import { TransferCard } from './TransferCard'
import { TripSelector } from './TripSelector'
import { GpxDropzone } from './GpxDropzone'
import { Button } from '@/components/ui/button'
import { PanelLeftClose, PanelLeft, BarChart3, MapPin, Plus } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'
import { transfersApi } from '@/api/transfers'
import { transferKeys, tripKeys, itineraryKeys } from '@/lib/query-keys'

/** Floating open-button shown on the map when sidebar is closed */
export function SidebarToggleButton() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  if (sidebarOpen) return null
  return (
    <div className="absolute top-3 left-3 z-10">
      <Button
        variant="outline"
        size="icon"
        onClick={toggleSidebar}
        className="bg-background/90 backdrop-blur shadow-md"
        title="Sidebar öffnen"
      >
        <PanelLeft className="h-4 w-4" />
      </Button>
    </div>
  )
}

export function Sidebar() {
  const tripId = useAppStore((s) => s.activeTripId)
  const { data: baseCamps, isLoading } = useBaseCamps(tripId)
  const { data: transfers } = useTransfers(tripId)
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const setBottomPanel = useUIStore((s) => s.setBottomPanel)
  const openCreateCampDialog = useUIStore((s) => s.openCreateCampDialog)
  const queryClient = useQueryClient()
  const reorderBaseCamps = useReorderBaseCamps(tripId ?? '')

  const campSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  // Verhindert Doppel-Erstellung während eine Anfrage noch läuft
  const creatingRef = useRef(new Set<string>())
  // Verhindert Doppel-Löschung während eine Anfrage noch läuft
  const deletingRef = useRef(new Set<string>())

  // ── Auto-Sync der Transfers (fehlende erstellen, veraltete löschen) ────
  useEffect(() => {
    if (!tripId || !baseCamps || !transfers || baseCamps.length < 2) return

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

      // Transfer-Datum = Abreisetag des fromCamps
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

    // Alte Transfers entfernen, die nicht mehr zwischen benachbarten Camps liegen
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
  }, [tripId, baseCamps, transfers, queryClient])

  if (!sidebarOpen) return null

  const sortedCamps = baseCamps
    ? [...baseCamps].sort((a, b) => a.orderIndex - b.orderIndex)
    : []

  const handleBaseCampDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = sortedCamps.findIndex((c) => c.id === active.id)
    const newIdx = sortedCamps.findIndex((c) => c.id === over.id)
    if (oldIdx === -1 || newIdx === -1) return
    const reordered = arrayMove(sortedCamps, oldIdx, newIdx)
    reorderBaseCamps.mutate(reordered.map((c, i) => ({ id: c.id, orderIndex: i })))
  }

  return (
    <div className="w-80 border-r bg-background flex flex-col h-full shadow-xl md:shadow-none overflow-x-hidden">
      {/* Header */}
      <div className="p-3 border-b flex items-center justify-between">
        <TripSelector />
        <div className="flex gap-1">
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
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setBottomPanel('stats')}
            title="Statistiken"
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleSidebar} title="Sidebar schließen">
            <PanelLeftClose className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1">
          {/* Skeleton */}
          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          )}

          {/* Kein Trip ausgewählt */}
          {!isLoading && !tripId && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <p className="font-medium mb-1">Willkommen bei VeloHub 🚴</p>
              <p>Erstelle oben einen neuen Trip,</p>
              <p>um loszuplanen.</p>
            </div>
          )}

          {/* Keine BaseCamps */}
          {baseCamps && baseCamps.length === 0 && tripId && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <p className="font-medium mb-1">Noch keine BaseCamps</p>
              <p>Doppelklicke auf die Karte,</p>
              <p>um ein BaseCamp zu erstellen.</p>
            </div>
          )}

          {/* ── Interleaved: BaseCamp → Transfer → BaseCamp → … ── */}
          <DndContext
            sensors={campSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleBaseCampDragEnd}
          >
            <SortableContext
              items={sortedCamps.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              {sortedCamps.map((camp, i) => {
                const nextCamp = sortedCamps[i + 1]
                const transfer = nextCamp
                  ? transfers?.find(
                      (t) => t.fromCampId === camp.id && t.toCampId === nextCamp.id,
                    )
                  : undefined

                // Connector anzeigen wenn nächstes Camp existiert und
                // Transfer entweder vorhanden ODER gerade erstellt wird
                const showConnector =
                  !!nextCamp &&
                  (!!transfer || creatingRef.current.has(`${camp.id}→${nextCamp.id}`))

                return (
                  <Fragment key={camp.id}>
                    <BaseCampCard camp={camp} index={i} />
                    {showConnector && (
                      <TransferCard transfer={transfer} tripId={tripId!} />
                    )}
                  </Fragment>
                )
              })}
            </SortableContext>
          </DndContext>

          {/* GPX Upload */}
          {tripId && baseCamps && baseCamps.length > 0 && (
            <div className="pt-2">
              <GpxDropzone />
            </div>
          )}
        </div>
      </ScrollArea>

    </div>
  )
}


import { Fragment } from 'react'
import {
  DndContext,
  closestCenter,
  MouseSensor,
  TouchSensor,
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
import { useTransferSync } from '@/hooks/use-transfer-sync'
import { BaseCampCard } from './BaseCampCard'
import { TransferCard } from './TransferCard'
import { TripSelector } from './TripSelector'
import { GpxDropzone } from './GpxDropzone'
import { Button } from '@/components/ui/button'
import { PanelLeftClose, PanelLeft, BarChart3, CalendarDays, MapPin, Plus } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'

/** Floating open-button shown on the map when sidebar is closed */
export function SidebarToggleButton() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  if (sidebarOpen) return null
  return (
    <div className="absolute top-3 left-3 z-10 hidden md:block">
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

interface SidebarContentProps {
  mode?: 'desktop' | 'mobile'
  onClose: () => void
}

export function SidebarContent({ mode = 'desktop', onClose }: SidebarContentProps) {
  const isMobile = mode === 'mobile'
  const tripId = useAppStore((s) => s.activeTripId)
  const { data: baseCamps, isLoading } = useBaseCamps(tripId)
  const { data: transfers } = useTransfers(tripId)
  const setBottomPanel = useUIStore((s) => s.setBottomPanel)
  const openCreateCampDialog = useUIStore((s) => s.openCreateCampDialog)
  const reorderBaseCamps = useReorderBaseCamps(tripId ?? '')

  const campSensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 320, tolerance: 12 } }),
  )

  useTransferSync({ tripId, baseCamps, transfers })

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
    const startIndex = reordered.length > 0 ? Math.min(...reordered.map((c) => c.orderIndex)) : 0
    reorderBaseCamps.mutate(
      reordered.map((c, i) => ({ id: c.id, orderIndex: startIndex + i }))
    )
  }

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
    <div className={isMobile ? 'bg-background flex flex-col h-full min-h-0 overflow-hidden' : 'w-[21rem] lg:w-[23rem] xl:w-96 border-r bg-background flex flex-col h-full shadow-xl md:shadow-none overflow-x-hidden pt-[env(safe-area-inset-top)]'}>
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
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setBottomPanel('itinerary')}
              title="Reiseplan"
            >
              <CalendarDays className="h-4 w-4" />
            </Button>
          )}
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setBottomPanel('stats')}
              title="Statistiken"
            >
              <BarChart3 className="h-4 w-4" />
            </Button>
          )}
          {!isMobile && (
            <Button variant="ghost" size="icon" onClick={onClose} title="Schließen">
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {isMobile ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] touch-pan-y [webkit-overflow-scrolling:touch]">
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

            {/* Mobile: no outer DnD wrapper so vertical scroll remains smooth/reliable */}
            {sortedCamps.map((camp, i) => {
              const nextCamp = sortedCamps[i + 1]
              const transfer = nextCamp
                ? transfers?.find(
                    (t) => t.fromCampId === camp.id && t.toCampId === nextCamp.id,
                  )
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
                  {showConnector && (
                    <TransferCard transfer={transfer} tripId={tripId!} />
                  )}
                </Fragment>
              )
            })}

            {tripId && baseCamps && baseCamps.length > 0 && (
              <div className="pt-2">
                <GpxDropzone />
              </div>
            )}
          </div>
        </div>
      ) : (
      <ScrollArea className="flex-1 pb-[env(safe-area-inset-bottom)]">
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

                const showConnector = !!nextCamp && !!transfer

                return (
                  <Fragment key={camp.id}>
                    <BaseCampCard
                      camp={camp}
                      index={i}
                      isMobile={false}
                      totalCount={sortedCamps.length}
                      isReordering={reorderBaseCamps.isPending}
                      onMoveUp={() => moveBaseCampByOffset(camp.id, -1)}
                      onMoveDown={() => moveBaseCampByOffset(camp.id, 1)}
                    />
                    {showConnector && (
                      <TransferCard transfer={transfer} tripId={tripId!} />
                    )}
                  </Fragment>
                )
              })}
            </SortableContext>
          </DndContext>

          {tripId && baseCamps && baseCamps.length > 0 && (
            <div className="pt-2">
              <GpxDropzone />
            </div>
          )}
        </div>
      </ScrollArea>
      )}
    </div>
  )
}

export function Sidebar() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)

  if (!sidebarOpen) return null
  return <SidebarContent mode="desktop" onClose={toggleSidebar} />
}


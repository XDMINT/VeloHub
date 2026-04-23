import {
  MapPin,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Trash2,
  Mountain,
  Route,
  Pencil,
  Coffee,
  Plus,
  GripVertical,
} from 'lucide-react'
import { useState } from 'react'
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
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/app-store'
import { useMapStore } from '@/stores/map-store'
import { useUIStore } from '@/stores/ui-store'
import { useCyclingRoutes, useDeleteRoute, useReorderRoutes } from '@/hooks/use-cycling-routes'
import {
  useDeleteBaseCamp,
  useBaseCampStats,
  useAddRestDay,
  useRemoveRestDay,
  useReorderRestDays,
} from '@/hooks/use-basecamps'
import { formatDateShort, formatDistance, formatElevation } from '@/lib/format'
import { getRouteColor } from '@/lib/geo'
import { RouteItem } from './RouteItem'
import { RestDayCard } from './RestDayCard'
import type { BaseCampResponse, RestDayItem } from '@/types/basecamp'
import type { CyclingRouteResponse } from '@/types/cycling-route'

// ── Unified list item type ──────────────────────────────────────────────────
type SortableItem =
  | { type: 'route'; id: string; orderIndex: number; routeData: CyclingRouteResponse }
  | { type: 'restday'; id: string; orderIndex: number; restData: RestDayItem }

interface Props {
  camp: BaseCampResponse
  index: number
  isMobile: boolean
  totalCount: number
  isReordering?: boolean
  onMoveUp?: () => void
  onMoveDown?: () => void
}

export function BaseCampCard({
  camp,
  index,
  isMobile,
  totalCount,
  isReordering = false,
  onMoveUp,
  onMoveDown,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const [addingRestDay, setAddingRestDay] = useState(false)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const selectBaseCamp = useAppStore((s) => s.selectBaseCamp)
  const flyTo = useMapStore((s) => s.flyTo)
  const tripId = useAppStore((s) => s.activeTripId)
  const setBottomPanel = useUIStore((s) => s.setBottomPanel)
  const openEditCampDialog = useUIStore((s) => s.openEditCampDialog)

  const isSelected = selectedBaseCampId === camp.id
  const color = getRouteColor(index)
  const { data: routes } = useCyclingRoutes(tripId, camp.id)
  const { data: stats } = useBaseCampStats(tripId, camp.id)
  const deleteCamp = useDeleteBaseCamp(tripId!)
  const reorderRoutes = useReorderRoutes(tripId!, camp.id)
  const deleteRoute = useDeleteRoute(tripId!, camp.id)
  const reorderRestDays = useReorderRestDays(tripId!)
  const addRestDay = useAddRestDay(tripId!)
  const removeRestDay = useRemoveRestDay(tripId!)
  const isPlanMutationPending =
    reorderRoutes.isPending ||
    reorderRestDays.isPending ||
    addRestDay.isPending ||
    removeRestDay.isPending ||
    deleteRoute.isPending
  const hasPlanMutationError =
    reorderRoutes.isError ||
    reorderRestDays.isError ||
    addRestDay.isError ||
    removeRestDay.isError ||
    deleteRoute.isError

  // ── Outer sortable: BaseCamp-Reihenfolge (Context in Sidebar) ─────────────
  const {
    attributes: campAttributes,
    listeners: campListeners,
    setNodeRef: setCampRef,
    transform: campTransform,
    transition: campTransition,
    isDragging: isCampDragging,
  } = useSortable({ id: camp.id, disabled: isMobile })

  const campStyle = {
    transform: CSS.Transform.toString(campTransform),
    transition: campTransition,
    opacity: isCampDragging ? 0.4 : 1,
  }

  // ── Inner DnD: Routen + Ruhetage gemeinsam ────────────────────────────────
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 320, tolerance: 12 } }),
  )

  const combined: SortableItem[] = [
    ...(routes ?? []).map((r) => ({
      type: 'route' as const,
      id: r.id,
      orderIndex: r.orderIndex,
      routeData: r,
    })),
    ...(camp.restDays ?? []).map((rd) => ({
      type: 'restday' as const,
      id: `restday-${rd.date}`,
      orderIndex: rd.orderIndex,
      restData: rd,
    })),
  ].sort((a, b) => a.orderIndex - b.orderIndex)

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIdx = combined.findIndex((item) => item.id === active.id)
    const newIdx = combined.findIndex((item) => item.id === over.id)
    if (oldIdx === -1 || newIdx === -1) return

    const startIndex = combined.length > 0 ? Math.min(...combined.map((item) => item.orderIndex)) : 0
    const reordered = arrayMove(combined, oldIdx, newIdx).map((item, i) => ({
      ...item,
      orderIndex: startIndex + i,
    }))

    const routeItems = reordered
      .filter((item): item is typeof item & { type: 'route' } => item.type === 'route')
      .map((item) => ({ id: item.routeData.id, orderIndex: item.orderIndex }))

    const restItems = reordered
      .filter((item): item is typeof item & { type: 'restday' } => item.type === 'restday')
      .map((item) => ({ date: item.restData.date, orderIndex: item.orderIndex }))

    if (routeItems.length > 0) reorderRoutes.mutate(routeItems)
    if (restItems.length > 0) reorderRestDays.mutate({ baseCampId: camp.id, items: restItems })
  }

  const handleClick = () => {
    selectBaseCamp(camp.id)
    flyTo(camp.location.longitude, camp.location.latitude, 12)
  }

  // Verfügbare Tage für Ruhetag-Auswahl (arrivalDate bis departureDate-1, noch nicht markiert)
  // String-Vergleich direkt mit ISO-Datum → kein Timezone-Versatz
  const availableRestDays = (() => {
    const days: string[] = []
    let current = camp.arrivalDate
    while (current < camp.departureDate) {
      if (!camp.restDays.some((rd) => rd.date === current)) days.push(current)
      const [y, m, d] = current.split('-').map(Number) as [number, number, number]
      const next = new Date(y, m - 1, d + 1)
      current = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
    }
    return days
  })()

  const hasContent = combined.length > 0
  return (
    <div ref={setCampRef} style={campStyle} className="min-w-0 overflow-hidden">
      <Card
        className={`transition-all cursor-pointer overflow-hidden ${
          isSelected
            ? 'ring-2 ring-primary/50 border-primary/35 bg-primary/[0.04] shadow-lg'
            : 'hover:shadow-sm'
        }`}
        style={{ borderLeftColor: color, borderLeftWidth: 4 }}
        onClick={handleClick}
      >
        <CardHeader className="p-3 pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {/* Drag-Handle für BaseCamp-Reihenfolge */}
              {!isMobile ? (
                <span
                  {...campAttributes}
                  {...campListeners}
                  className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground shrink-0 touch-none p-1 -m-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <GripVertical className="h-4 w-4" />
                </span>
              ) : (
                <div className="flex flex-col shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    disabled={index === 0 || isReordering}
                    onClick={(e) => {
                      e.stopPropagation()
                      onMoveUp?.()
                    }}
                    title="BaseCamp nach oben"
                  >
                    <ChevronUp className="h-3 w-3" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 -mt-0.5"
                    disabled={index >= totalCount - 1 || isReordering}
                    onClick={(e) => {
                      e.stopPropagation()
                      onMoveDown?.()
                    }}
                    title="BaseCamp nach unten"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </div>
              )}
              <MapPin className="h-4 w-4 shrink-0" style={{ color }} />
              <CardTitle className="text-sm truncate">{camp.name}</CardTitle>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Badge variant="outline" className="text-[10px] shrink-0">
                #{index + 1}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={(e) => {
                  e.stopPropagation()
                  openEditCampDialog(camp.id)
                }}
                title="BaseCamp bearbeiten"
              >
                <Pencil className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm('BaseCamp löschen?')) deleteCamp.mutate(camp.id)
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {formatDateShort(camp.arrivalDate)} – {formatDateShort(camp.departureDate)}
          </p>
        </CardHeader>

        {/* Stats */}
        {stats && stats.routeCount > 0 && (
          <CardContent className="px-3 pb-2">
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Route className="h-3 w-3" />
                {stats.routeCount} Touren
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {formatDistance(stats.totalDistanceMeters)}
              </span>
              <span className="flex items-center gap-1">
                <Mountain className="h-3 w-3" />
                {formatElevation(stats.totalElevationGain)}
              </span>
            </div>
          </CardContent>
        )}

        {/* Expandable: Routen + Ruhetage gemeinsam */}
        {hasContent && (
          <CardContent className="px-3 pb-3">
            <button
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
              onClick={(e) => {
                e.stopPropagation()
                setExpanded(!expanded)
              }}
            >
              {expanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
              {routes?.length ?? 0} Route{(routes?.length ?? 0) !== 1 ? 'n' : ''}
              {camp.restDays.length > 0 && (
                <span className="ml-1 text-muted-foreground/60">
                  · {camp.restDays.length} Ruhetag
                  {camp.restDays.length !== 1 ? 'e' : ''}
                </span>
              )}
            </button>

            {expanded && (
              <div className="mt-2 space-y-0.5" onClick={(e) => e.stopPropagation()}>
                {(isPlanMutationPending || hasPlanMutationError) && (
                  <p
                    className={`text-[11px] mb-1 ${hasPlanMutationError ? 'text-destructive' : 'text-muted-foreground'}`}
                    aria-live="polite"
                  >
                    {hasPlanMutationError ? 'Aenderung konnte nicht gespeichert werden.' : 'Aenderungen werden gespeichert...'}
                  </p>
                )}

                {/* ── Gemeinsame sortierbare Liste ── */}
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={combined.map((item) => item.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {combined.map((item) =>
                      item.type === 'route' ? (
                        <RouteItem
                          key={item.id}
                          route={item.routeData}
                          color={getRouteColor(item.routeData.orderIndex)}
                          fullCardDrag={isMobile}
                          onShowElevation={() => setBottomPanel('elevation')}
                          onDelete={() => {
                            if (confirm(`Tour „${item.routeData.name}“ löschen?`)) {
                              deleteRoute.mutate(item.routeData.id)
                            }
                          }}
                          isDeleting={deleteRoute.isPending}
                        />
                      ) : (
                        <RestDayCard
                          key={item.id}
                          date={item.restData.date}
                          dndId={item.id}
                          fullCardDrag={isMobile}
                          onRemove={() =>
                            removeRestDay.mutate({
                              baseCampId: camp.id,
                              date: item.restData.date,
                            })
                          }
                        />
                      )
                    )}
                  </SortableContext>
                </DndContext>

                {/* ── Ruhetag hinzufügen ── */}
                {availableRestDays.length > 0 && (
                  <div className="pt-1.5">
                    {!addingRestDay ? (
                      <button
                        className="flex items-center gap-1 text-xs text-muted-foreground/60 hover:text-muted-foreground py-1 w-full"
                        onClick={() => setAddingRestDay(true)}
                      >
                        <Coffee className="h-3 w-3" />
                        <Plus className="h-3 w-3 -ml-0.5" />
                        Ruhetag hinzufügen
                      </button>
                    ) : (
                      <select
                        autoFocus
                        className="mt-1 w-full text-xs rounded-md border bg-background px-2 py-1.5 outline-none focus:ring-1 focus:ring-ring"
                        defaultValue=""
                        onChange={(e) => {
                          if (addRestDay.isPending) return
                          if (!e.target.value) return
                          addRestDay.mutate({ baseCampId: camp.id, date: e.target.value })
                          setAddingRestDay(false)
                        }}
                        disabled={addRestDay.isPending}
                        onBlur={() => setAddingRestDay(false)}
                      >
                        <option value="" disabled>
                          Datum wählen…
                        </option>
                        {availableRestDays.map((d) => (
                          <option key={d} value={d}>
                            {formatDateShort(d)} – {d}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        )}

      </Card>
    </div>
  )
}


import { Mountain, TrendingUp, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAppStore } from '@/stores/app-store'
import { formatDateShort, formatDistance, formatElevation } from '@/lib/format'
import type { CyclingRouteResponse } from '@/types/cycling-route'

interface Props {
  route: CyclingRouteResponse
  color: string
  fullCardDrag?: boolean
  onShowElevation: () => void
  onDelete: () => void
  isDeleting?: boolean
}

export function RouteItem({ route, color, fullCardDrag = false, onShowElevation, onDelete, isDeleting = false }: Props) {
  const selectedRouteId = useAppStore((s) => s.selectedRouteId)
  const selectRoute = useAppStore((s) => s.selectRoute)
  const isSelected = selectedRouteId === route.id

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: route.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="min-w-0 overflow-hidden">
      <button
        {...(fullCardDrag ? attributes : {})}
        {...(fullCardDrag ? listeners : {})}
        className={`w-full min-w-0 overflow-hidden text-left p-2 rounded-lg text-xs transition-all border ${
          isSelected
            ? 'bg-accent border-accent-foreground/15 shadow-sm'
            : 'border-border/70 hover:bg-muted/50 hover:border-border'
        }`}
        onClick={(e) => {
          e.stopPropagation()
          selectRoute(route.id)
          onShowElevation()
        }}
      >
        <div className="flex items-start gap-1.5 min-w-0">
          {/* Drag handle */}
          <span
            {...(!fullCardDrag ? attributes : {})}
            {...(!fullCardDrag ? listeners : {})}
            className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground shrink-0 touch-none p-1 -m-1"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </span>
          <div className="w-2 h-2 rounded-full shrink-0 mt-1" style={{ backgroundColor: color }} />
          <span className="font-medium min-w-0 flex-1 whitespace-normal break-all">
            {route.name}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            disabled={isDeleting}
            title="Tour löschen"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="flex gap-3 mt-1 ml-9 text-muted-foreground">
          <span className="flex items-center gap-0.5">
            <TrendingUp className="h-3 w-3" />
            {formatDistance(route.distanceMeters)}
          </span>
          <span className="flex items-center gap-0.5">
            <Mountain className="h-3 w-3" />
            {formatElevation(route.elevationGain)}
          </span>
          {route.scheduledDate && (
            <span className="flex items-center gap-0.5">
              {formatDateShort(route.scheduledDate)}
            </span>
          )}
        </div>
      </button>
    </div>
  )
}

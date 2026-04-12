import { Mountain, TrendingUp, GripVertical } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAppStore } from '@/stores/app-store'
import { formatDistance, formatElevation, formatDateShort } from '@/lib/format'
import type { CyclingRouteResponse } from '@/types/cycling-route'

interface Props {
  route: CyclingRouteResponse
  color: string
  onShowElevation: () => void
}

export function RouteItem({ route, color, onShowElevation }: Props) {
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
    <div ref={setNodeRef} style={style}>
      <button
        className={`w-full text-left p-2 rounded-lg text-xs transition-all ${
          isSelected ? 'bg-accent shadow-sm' : 'hover:bg-muted/50'
        }`}
        onClick={(e) => {
          e.stopPropagation()
          selectRoute(route.id)
          onShowElevation()
        }}
      >
        <div className="flex items-center gap-1.5">
          {/* Drag handle */}
          <span
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground shrink-0 touch-none"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </span>
          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
          <span className="font-medium truncate">{route.name}</span>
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
            <span>{formatDateShort(route.scheduledDate)}</span>
          )}
        </div>
      </button>
    </div>
  )
}

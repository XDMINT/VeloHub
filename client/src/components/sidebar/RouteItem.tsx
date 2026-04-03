import { Mountain, TrendingUp } from 'lucide-react'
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

  return (
    <button
      className={`w-full text-left p-2 rounded-lg text-xs transition-all ${
        isSelected
          ? 'bg-accent shadow-sm'
          : 'hover:bg-muted/50'
      }`}
      onClick={(e) => {
        e.stopPropagation()
        selectRoute(route.id)
        onShowElevation()
      }}
    >
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
        <span className="font-medium truncate">{route.name}</span>
      </div>
      <div className="flex gap-3 mt-1 ml-4 text-muted-foreground">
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
  )
}


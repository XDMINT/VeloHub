import {
  MapPin,
  ChevronDown,
  ChevronRight,
  Trash2,
  Mountain,
  Route,
  Pencil,
} from 'lucide-react'
import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/app-store'
import { useMapStore } from '@/stores/map-store'
import { useUIStore } from '@/stores/ui-store'
import { useCyclingRoutes } from '@/hooks/use-cycling-routes'
import { useDeleteBaseCamp } from '@/hooks/use-basecamps'
import { useBaseCampStats } from '@/hooks/use-basecamps'
import { formatDateShort, formatDistance, formatElevation } from '@/lib/format'
import { getRouteColor } from '@/lib/geo'
import { RouteItem } from './RouteItem'
import { EditBaseCampDialog } from './EditBaseCampDialog'
import type { BaseCampResponse } from '@/types/basecamp'

interface Props {
  camp: BaseCampResponse
  index: number
}

export function BaseCampCard({ camp, index }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const selectBaseCamp = useAppStore((s) => s.selectBaseCamp)
  const flyTo = useMapStore((s) => s.flyTo)
  const tripId = useAppStore((s) => s.activeTripId)
  const setBottomPanel = useUIStore((s) => s.setBottomPanel)

  const isSelected = selectedBaseCampId === camp.id
  const color = getRouteColor(index)
  const { data: routes } = useCyclingRoutes(tripId, camp.id)
  const { data: stats } = useBaseCampStats(tripId, camp.id)
  const deleteCamp = useDeleteBaseCamp(tripId!)

  const handleClick = () => {
    selectBaseCamp(camp.id)
    flyTo(camp.location.longitude, camp.location.latitude, 12)
  }

  return (
    <Card
      className={`transition-all cursor-pointer ${
        isSelected ? 'ring-2 shadow-md' : 'hover:shadow-sm'
      }`}
      style={{ borderLeftColor: color, borderLeftWidth: 4 }}
      onClick={handleClick}
    >
      <CardHeader className="p-3 pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="h-4 w-4 shrink-0" style={{ color }} />
            <CardTitle className="text-sm truncate">{camp.name}</CardTitle>
          </div>
          <div className="flex items-center gap-1">
            <Badge variant="outline" className="text-[10px] shrink-0">
              #{index + 1}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
              onClick={(e) => {
                e.stopPropagation()
                setEditOpen(true)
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

      {/* Stats summary */}
      {stats && stats.routeCount > 0 && (
        <CardContent className="px-3 pb-2">
          <div className="flex gap-3 text-xs text-muted-foreground">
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

      {/* Routes expandable */}
      {routes && routes.length > 0 && (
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
            {routes.length} Route{routes.length > 1 ? 'n' : ''}
          </button>

          {expanded && (
            <div className="mt-2 space-y-1.5">
              {routes.map((route) => (
                <RouteItem
                  key={route.id}
                  route={route}
                  color={color}
                  onShowElevation={() => setBottomPanel('elevation')}
                />
              ))}
            </div>
          )}
        </CardContent>
      )}

      {/* Edit-Dialog */}
      {tripId && (
        <EditBaseCampDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          camp={camp}
          tripId={tripId}
        />
      )}
    </Card>
  )
}


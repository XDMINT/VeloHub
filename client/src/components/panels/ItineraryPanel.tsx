import { useAppStore } from '@/stores/app-store'
import { useMapStore } from '@/stores/map-store'
import { useUIStore } from '@/stores/ui-store'
import { useItinerary } from '@/hooks/use-itinerary'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { Badge } from '@/components/ui/badge'
import { formatDateShort, formatDistance, formatElevation } from '@/lib/format'
import type { ItineraryEntryType } from '@/types/itinerary'

function entryTypeLabel(type: ItineraryEntryType): string {
  switch (type) {
    case 'CYCLING': return 'Radtour'
    case 'TRANSFER_DEPARTURE': return 'Transfer Abfahrt'
    case 'TRANSFER_ARRIVAL': return 'Transfer Ankunft'
    case 'REST_DAY': return 'Ruhetag'
  }
}

function dayToneClass(types: ItineraryEntryType[]): string {
  if (types.includes('CYCLING')) return 'bg-emerald-500/20'
  if (types.includes('TRANSFER_DEPARTURE') || types.includes('TRANSFER_ARRIVAL')) return 'bg-blue-500/20'
  return 'bg-amber-500/20'
}

export function ItineraryPanel() {
  const tripId = useAppStore((s) => s.activeTripId)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const selectedRouteId = useAppStore((s) => s.selectedRouteId)
  const selectedTransferId = useAppStore((s) => s.selectedTransferId)
  const selectBaseCamp = useAppStore((s) => s.selectBaseCamp)
  const selectRoute = useAppStore((s) => s.selectRoute)
  const selectTransfer = useAppStore((s) => s.selectTransfer)
  const setBottomPanel = useUIStore((s) => s.setBottomPanel)
  const flyTo = useMapStore((s) => s.flyTo)

  const { data: itinerary, isLoading } = useItinerary(tripId)
  const { data: baseCamps } = useBaseCamps(tripId)

  if (!tripId) {
    return (
      <div className="h-28 flex items-center justify-center text-sm text-muted-foreground">
        Kein Trip ausgewählt.
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-2 py-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>
    )
  }

  if (!itinerary || itinerary.days.length === 0) {
    return (
      <div className="h-28 flex items-center justify-center text-sm text-muted-foreground">
        Noch keine geplanten Reisetage.
      </div>
    )
  }

  return (
    <div className="max-h-[34vh] overflow-y-auto space-y-2 py-2">
      {itinerary.days.map((day) => (
        (() => {
          const types = day.entries.map((entry) => entry.type)
          const tone = dayToneClass(types)
          const camp = baseCamps?.find((c) => c.id === day.baseCampId)
          return (
        <button
          key={day.date}
          className={`relative w-full text-left p-2.5 pl-4 rounded-lg border transition-colors ${
            selectedBaseCampId === day.baseCampId
              ? 'bg-accent border-accent-foreground/10'
              : 'bg-muted/30 border-transparent hover:bg-muted/50'
          }`}
          onClick={() => {
            if (!camp) return
            selectBaseCamp(camp.id)
            flyTo(camp.location.longitude, camp.location.latitude, 12)
          }}
        >
          <span
            aria-hidden
            className={`absolute left-1.5 top-2 bottom-2 w-1 rounded-full ${tone}`}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium">
              Tag {day.dayNumber} · {formatDateShort(day.date)}
            </span>
            <Badge variant="outline" className="text-[10px]">
              {day.baseCampName}
            </Badge>
          </div>

          {day.entries.map((entry, i) => (
            <button
              key={i}
              type="button"
              disabled={!entry.cycling && !entry.transfer}
              className={`text-xs mt-1 text-left w-full rounded px-1 py-0.5 ${
                entry.cycling || entry.transfer ? 'text-muted-foreground hover:bg-muted/50' : 'text-muted-foreground'
              } ${
                (entry.cycling && selectedRouteId === entry.cycling.routeId) ||
                (entry.transfer && selectedTransferId === entry.transfer.transferId)
                  ? 'bg-accent text-foreground'
                  : ''
              }`}
              onClick={(e) => {
                if (!entry.cycling && !entry.transfer) return
                e.stopPropagation()
                if (camp) {
                  selectBaseCamp(camp.id)
                  flyTo(camp.location.longitude, camp.location.latitude, 12)
                }
                if (entry.cycling) {
                  selectRoute(entry.cycling.routeId)
                  setBottomPanel('elevation')
                }
                if (entry.transfer) selectTransfer(entry.transfer.transferId)
              }}
            >
              {entryTypeLabel(entry.type)}
              {entry.cycling && (
                <span className="ml-1">
                  - {entry.cycling.name} ({formatDistance(entry.cycling.distanceMeters)}, {formatElevation(entry.cycling.elevationGain)})
                </span>
              )}
              {entry.transfer && (
                <span className="ml-1">
                  - {entry.transfer.fromCampName} {'->'} {entry.transfer.toCampName}
                </span>
              )}
            </button>
          ))}
        </button>
          )
        })()
      ))}
    </div>
  )
}





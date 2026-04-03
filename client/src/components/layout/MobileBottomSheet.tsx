import { useState } from 'react'
import { ChevronUp, X } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useItinerary } from '@/hooks/use-itinerary'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { useMapStore } from '@/stores/map-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDateShort, formatDistance, formatElevation } from '@/lib/format'
import type { ItineraryEntryType } from '@/types/itinerary'

function entryTypeLabel(type: ItineraryEntryType): string {
  switch (type) {
    case 'CYCLING': return '🚴 Radtour'
    case 'TRANSFER_DEPARTURE': return '🚗 Abfahrt'
    case 'TRANSFER_ARRIVAL': return '🚗 Ankunft'
    case 'REST_DAY': return '☀️ Ruhetag'
  }
}

export function MobileBottomSheet() {
  const [expanded, setExpanded] = useState(false)
  const tripId = useAppStore((s) => s.activeTripId)
  const selectBaseCamp = useAppStore((s) => s.selectBaseCamp)
  const flyTo = useMapStore((s) => s.flyTo)
  const { data: itinerary } = useItinerary(tripId)
  const { data: baseCamps } = useBaseCamps(tripId)

  if (!tripId || !itinerary) return null

  return (
    <>
      {/* Collapsed pill */}
      {!expanded && (
        <button
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 bg-background/95 backdrop-blur border rounded-full px-4 py-2 shadow-lg flex items-center gap-2"
          onClick={() => setExpanded(true)}
        >
          <ChevronUp className="h-4 w-4" />
          <span className="text-sm font-medium">
            {itinerary.tripName} · {itinerary.totalDays} Tage
          </span>
        </button>
      )}

      {/* Expanded sheet */}
      {expanded && (
        <div className="fixed inset-x-0 bottom-0 z-30 bg-background border-t rounded-t-2xl shadow-2xl max-h-[70vh] flex flex-col">
          <div className="flex items-center justify-between p-3 border-b">
            <span className="font-semibold text-sm">{itinerary.tripName}</span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setExpanded(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {itinerary.days.map((day) => (
              <button
                key={day.date}
                className="w-full text-left p-3 rounded-lg bg-muted/40 hover:bg-muted transition-colors"
                onClick={() => {
                  const camp = baseCamps?.find((c) => c.id === day.baseCampId)
                  if (camp) {
                    selectBaseCamp(camp.id)
                    flyTo(camp.location.longitude, camp.location.latitude, 12)
                  }
                  setExpanded(false)
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">
                    Tag {day.dayNumber} · {formatDateShort(day.date)}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {day.baseCampName}
                  </Badge>
                </div>
                {day.entries.map((entry, i) => (
                  <div key={i} className="text-xs text-muted-foreground mt-1">
                    {entryTypeLabel(entry.type)}
                    {entry.cycling && (
                      <span className="ml-1">
                        – {entry.cycling.name} ({formatDistance(entry.cycling.distanceMeters)}, {formatElevation(entry.cycling.elevationGain)})
                      </span>
                    )}
                    {entry.transfer && (
                      <span className="ml-1">
                        – {entry.transfer.fromCampName} → {entry.transfer.toCampName}
                      </span>
                    )}
                  </div>
                ))}
                {day.entries.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">☀️ Ruhetag</p>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}



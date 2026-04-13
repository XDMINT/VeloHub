import { useEffect, useMemo } from 'react'
import { ChevronUp, X } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useItinerary } from '@/hooks/use-itinerary'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { useMapStore } from '@/stores/map-store'
import { useUIStore } from '@/stores/ui-store'
import { useTripStats } from '@/hooks/use-trips'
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

function dayToneClass(types: ItineraryEntryType[]): string {
  if (types.includes('CYCLING')) return 'bg-emerald-500/20'
  if (types.includes('TRANSFER_DEPARTURE') || types.includes('TRANSFER_ARRIVAL')) return 'bg-blue-500/20'
  return 'bg-amber-500/20'
}

export function MobileBottomSheet() {
  const expanded = useUIStore((s) => s.mobileSheetOpen)
  const setExpanded = useUIStore((s) => s.setMobileSheet)
  const tripId = useAppStore((s) => s.activeTripId)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const selectBaseCamp = useAppStore((s) => s.selectBaseCamp)
  const flyTo = useMapStore((s) => s.flyTo)
  const { data: itinerary, isLoading, refetch, dataUpdatedAt } = useItinerary(tripId)
  const { data: tripStats } = useTripStats(tripId)
  const { data: baseCamps } = useBaseCamps(tripId)

  useEffect(() => {
    if (!tripId && expanded) setExpanded(false)
  }, [tripId, expanded, setExpanded])

  useEffect(() => {
    if (expanded && tripId) {
      // Reduce extra calls: only refresh when cached itinerary is older than 60s.
      if (Date.now() - dataUpdatedAt > 60_000) {
        refetch()
      }
    }
  }, [expanded, tripId, refetch, dataUpdatedAt])

  const counts = useMemo(() => {
    if (!itinerary) return { tours: 0, transfers: 0, restDays: 0 }
    let tours = 0
    let transfers = 0
    let restDays = 0

    for (const day of itinerary.days) {
      if (day.entries.length === 0) {
        restDays += 1
        continue
      }

      let hasRestEntry = false
      for (const entry of day.entries) {
        if (entry.type === 'CYCLING') tours += 1
        if (entry.type === 'TRANSFER_DEPARTURE' || entry.type === 'TRANSFER_ARRIVAL') transfers += 1
        if (entry.type === 'REST_DAY') hasRestEntry = true
      }
      if (hasRestEntry) restDays += 1
    }

    return { tours, transfers, restDays }
  }, [itinerary])

  const totalTours = Math.max(counts.tours, tripStats?.totalCyclingRoutes ?? 0)
  const totalCyclingDays = Math.max(
    itinerary?.days.filter((day) => day.entries.some((entry) => entry.type === 'CYCLING')).length ?? 0,
    tripStats?.cyclingDays ?? 0,
  )

  if (!tripId) return null

  return (
    <>
      {expanded && (
        <div
          className="fixed inset-0 z-20 bg-black/35"
          onClick={() => setExpanded(false)}
        />
      )}

      {/* Collapsed pill */}
      {!expanded && (
        <button
          className="fixed left-1/2 -translate-x-1/2 z-20 bg-background/95 backdrop-blur border rounded-full px-4 py-2 shadow-lg flex items-center gap-2 bottom-[calc(env(safe-area-inset-bottom)+1rem)]"
          onClick={() => setExpanded(true)}
        >
          <ChevronUp className="h-4 w-4" />
          {isLoading && <span className="text-sm font-medium">Reiseplan wird geladen…</span>}
          {!isLoading && itinerary && (
            <span className="text-sm font-medium">
              {itinerary.tripName} · {totalTours} Tour{totalTours === 1 ? '' : 'en'}
            </span>
          )}
          {!isLoading && !itinerary && <span className="text-sm font-medium">Reiseplan</span>}
        </button>
      )}

      {/* Expanded sheet */}
      {expanded && (
        <div className="fixed inset-x-0 bottom-0 z-30 bg-background border-t rounded-t-2xl shadow-2xl max-h-[78dvh] flex flex-col">
          <div className="flex justify-center pt-2">
            <div className="h-1.5 w-12 rounded-full bg-muted-foreground/20" />
          </div>

          <div className="flex items-center justify-between p-3 border-b">
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{itinerary?.tripName ?? 'Reiseplan'}</p>
              {itinerary && (
                <p className="text-xs text-muted-foreground">
                  {itinerary.totalDays} Tage · {totalTours} Touren · {totalCyclingDays} Radtage
                </p>
              )}
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setExpanded(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
            {!itinerary && (
              <p className="text-sm text-muted-foreground py-3">Reiseplan wird geladen…</p>
            )}

            {itinerary?.days.map((day) => {
              const tone = dayToneClass(day.entries.map((entry) => entry.type))
              return (
              <button
                key={day.date}
                className={`relative w-full text-left p-3 pl-4 rounded-lg transition-colors border ${
                  selectedBaseCampId === day.baseCampId
                    ? 'bg-accent border-accent-foreground/10'
                    : 'bg-muted/40 border-transparent active:bg-muted'
                }`}
                onClick={() => {
                  const camp = baseCamps?.find((c) => c.id === day.baseCampId)
                  if (camp) {
                    selectBaseCamp(camp.id)
                    flyTo(camp.location.longitude, camp.location.latitude, 12)
                  }
                  setExpanded(false)
                }}
              >
                <span
                  aria-hidden
                  className={`absolute left-1.5 top-2 bottom-2 w-1 rounded-full ${tone}`}
                />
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
              )
            })}

            {itinerary && itinerary.days.length === 0 && (
              <p className="text-sm text-muted-foreground py-3">Noch keine Reisetage vorhanden.</p>
            )}

            {itinerary && itinerary.days.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                <Badge variant="outline" className="text-[10px]">{totalTours} Touren</Badge>
                <Badge variant="outline" className="text-[10px]">{totalCyclingDays} Radtage</Badge>
                <Badge variant="outline" className="text-[10px]">{counts.transfers} Transfers</Badge>
                <Badge variant="outline" className="text-[10px]">{counts.restDays} Ruhetage</Badge>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}



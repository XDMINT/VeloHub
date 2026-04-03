import {
  Bike,
  Car,
  Mountain,
  MapPin,
  Calendar,
  Route,
  Sun,
  TrendingUp,
} from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useTripStats } from '@/hooks/use-trips'
import {
  formatDistance,
  formatDistanceKm,
  formatElevation,
  formatDuration,
  formatDate,
} from '@/lib/format'

function StatItem({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ElementType
  label: string
  value: string
  sub?: string
}) {
  return (
    <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-muted/40">
      <div className="rounded-md bg-primary/10 p-1.5">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold tabular-nums transition-all">{value}</p>
        {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
      </div>
    </div>
  )
}

export function StatsPanel() {
  const tripId = useAppStore((s) => s.activeTripId)
  const { data: stats, isLoading } = useTripStats(tripId)

  if (!tripId) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
        Kein Trip ausgewählt.
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="py-2">
      <h3 className="text-sm font-semibold mb-3">{stats.tripName} – Übersicht</h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <StatItem
          icon={Calendar}
          label="Reisedauer"
          value={`${stats.totalDays} Tage`}
          sub={
            stats.startDate && stats.endDate
              ? `${formatDate(stats.startDate)} – ${formatDate(stats.endDate)}`
              : undefined
          }
        />
        <StatItem icon={MapPin} label="BaseCamps" value={String(stats.totalBaseCamps)} />
        <StatItem icon={Bike} label="Radtage" value={String(stats.cyclingDays)} />
        <StatItem icon={Sun} label="Ruhetage" value={String(stats.restDays)} />
        <StatItem
          icon={Route}
          label="Touren gesamt"
          value={String(stats.totalCyclingRoutes)}
          sub={formatDistance(stats.totalCyclingDistanceMeters)}
        />
        <StatItem
          icon={Mountain}
          label="Höhenmeter"
          value={formatElevation(stats.totalCyclingElevationGain)}
          sub={
            stats.avgCyclingDistancePerDayMeters
              ? `Ø ${formatDistance(stats.avgCyclingDistancePerDayMeters)} / Tag`
              : undefined
          }
        />
        <StatItem
          icon={TrendingUp}
          label="Längste Tour"
          value={stats.longestRouteMeters ? formatDistance(stats.longestRouteMeters) : '–'}
          sub={
            stats.maxElevationGainRoute
              ? `max ${formatElevation(stats.maxElevationGainRoute)}`
              : undefined
          }
        />
        <StatItem
          icon={Car}
          label="Transfers"
          value={`${stats.totalTransfers}× · ${formatDistanceKm(stats.totalCarDistanceKm)}`}
          sub={formatDuration(stats.totalCarDurationMinutes)}
        />
      </div>
    </div>
  )
}


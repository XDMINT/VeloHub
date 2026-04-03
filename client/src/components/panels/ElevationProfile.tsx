import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useAppStore } from '@/stores/app-store'
import { useMapStore } from '@/stores/map-store'
import { useElevationProfile } from '@/hooks/use-cycling-routes'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { formatDistance, formatElevation, formatGradient } from '@/lib/format'
import { getGradeColor } from '@/lib/geo'
import { Mountain } from 'lucide-react'
import { useCallback } from 'react'

export function ElevationProfile() {
  const tripId = useAppStore((s) => s.activeTripId)
  const routeId = useAppStore((s) => s.selectedRouteId)
  const selectedCampId = useAppStore((s) => s.selectedBaseCampId)
  const setElevationMarker = useMapStore((s) => s.setElevationMarker)
  const { data: baseCamps } = useBaseCamps(tripId)

  // find the camp that owns the selected route
  const baseCampId = selectedCampId ?? baseCamps?.[0]?.id ?? null

  const { data: profile, isLoading } = useElevationProfile(
    tripId,
    baseCampId,
    routeId
  )

  const onMouseMove = useCallback(
    (state: { activePayload?: Array<{ payload: { longitude: number; latitude: number } }> }) => {
      if (state.activePayload?.[0]) {
        const p = state.activePayload[0].payload
        setElevationMarker({ longitude: p.longitude, latitude: p.latitude })
      }
    },
    [setElevationMarker]
  )

  const onMouseLeave = useCallback(() => {
    setElevationMarker(null)
  }, [setElevationMarker])

  if (!routeId) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
        <Mountain className="h-5 w-5 mr-2 opacity-40" />
        Wähle eine Route aus, um das Höhenprofil zu sehen.
      </div>
    )
  }

  if (isLoading) {
    return <div className="h-40 bg-muted animate-pulse rounded-lg" />
  }

  if (!profile || !profile.hasElevationData) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
        Keine Höhendaten verfügbar.
      </div>
    )
  }

  const chartData = profile.points.map((p) => ({
    distance: p.distanceMeters / 1000, // km for X axis
    elevation: p.elevation ?? 0,
    grade: p.gradePct,
    longitude: p.longitude,
    latitude: p.latitude,
  }))

  return (
    <div className="h-44">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium">{profile.routeName}</span>
        <span className="text-xs text-muted-foreground">
          {formatDistance(profile.totalDistanceMeters)}
        </span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          onMouseMove={onMouseMove}
          onMouseLeave={onMouseLeave}
          margin={{ top: 5, right: 5, bottom: 20, left: 5 }}
        >
          <defs>
            <linearGradient id="elevGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="distance"
            tickFormatter={(v: number) => `${v.toFixed(0)}`}
            tick={{ fontSize: 10 }}
            label={{ value: 'km', position: 'bottom', fontSize: 10, offset: 0 }}
          />
          <YAxis
            tickFormatter={(v: number) => `${v.toFixed(0)}`}
            tick={{ fontSize: 10 }}
            label={{ value: 'm', angle: -90, position: 'insideLeft', fontSize: 10 }}
            width={40}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.[0]) return null
              const d = payload[0].payload as (typeof chartData)[number]
              return (
                <div className="bg-background/95 backdrop-blur border rounded-lg p-2 shadow-lg text-xs">
                  <p className="font-medium">{formatDistance(d.distance * 1000)}</p>
                  <p>{formatElevation(d.elevation)}</p>
                  <p style={{ color: getGradeColor(d.grade) }}>
                    Steigung: {formatGradient(d.grade)}
                  </p>
                </div>
              )
            }}
          />
          <Area
            type="monotone"
            dataKey="elevation"
            stroke="#ef4444"
            strokeWidth={1.5}
            fill="url(#elevGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}



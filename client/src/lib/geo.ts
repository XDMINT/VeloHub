import type { LineStringDto, PointDto } from '@/types/geometry'
import type { Feature, LineString, Point } from 'geojson'

export function pointToGeoJSON(p: PointDto): Feature<Point> {
  return {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [p.longitude, p.latitude],
    },
    properties: {},
  }
}

export function lineStringToGeoJSON(
  ls: LineStringDto,
  properties: Record<string, unknown> = {}
): Feature<LineString> {
  return {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: ls.coordinates.map((c) => [c.longitude, c.latitude]),
    },
    properties,
  }
}

export function lineStringToGeoJSONWithElevation(
  ls: LineStringDto,
  elevations: (number | null)[],
  grades: (number | null)[],
  properties: Record<string, unknown> = {}
): Feature<LineString> {
  return {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: ls.coordinates.map((c, i) => [
        c.longitude,
        c.latitude,
        elevations[i] ?? 0,
      ]),
    },
    properties: { ...properties, grades },
  }
}

/** Calculate map bounds for a list of points */
export function getBounds(
  points: PointDto[]
): [[number, number], [number, number]] | null {
  if (points.length === 0) return null

  let minLng = Infinity,
    minLat = Infinity,
    maxLng = -Infinity,
    maxLat = -Infinity

  for (const p of points) {
    if (p.longitude < minLng) minLng = p.longitude
    if (p.latitude < minLat) minLat = p.latitude
    if (p.longitude > maxLng) maxLng = p.longitude
    if (p.latitude > maxLat) maxLat = p.latitude
  }

  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ]
}

/** Get a color from the route palette */
const ROUTE_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
]

export function getRouteColor(index: number): string {
  return ROUTE_COLORS[index % ROUTE_COLORS.length]!
}

/** Grade-based color (elevation gradient) */
export function getGradeColor(gradePct: number | null): string {
  if (gradePct === null) return '#6b7280'
  const abs = Math.abs(gradePct)
  if (abs < 3) return '#22c55e' // flat/easy green
  if (abs < 6) return '#eab308' // moderate yellow
  if (abs < 10) return '#f97316' // hard orange
  if (abs < 15) return '#ef4444' // very hard red
  return '#991b1b' // extreme dark red
}


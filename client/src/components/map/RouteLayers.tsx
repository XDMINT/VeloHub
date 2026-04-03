import { Source, Layer } from 'react-map-gl/maplibre'
import { useCyclingRoutes } from '@/hooks/use-cycling-routes'
import { useAppStore } from '@/stores/app-store'
import { lineStringToGeoJSON, getRouteColor } from '@/lib/geo'
import type { BaseCampResponse } from '@/types/basecamp'
import type { FeatureCollection, LineString } from 'geojson'

interface Props {
  tripId: string
  baseCamps: BaseCampResponse[]
}

function RouteLayerForCamp({
  tripId,
  baseCamp,
  campIndex,
}: {
  tripId: string
  baseCamp: BaseCampResponse
  campIndex: number
}) {
  const { data: routes } = useCyclingRoutes(tripId, baseCamp.id)
  const selectedRouteId = useAppStore((s) => s.selectedRouteId)

  if (!routes || routes.length === 0) return null

  const color = getRouteColor(campIndex)
  const geojson: FeatureCollection<LineString> = {
    type: 'FeatureCollection',
    features: routes.map((r) =>
      lineStringToGeoJSON(r.trackGeom, {
        id: r.id,
        name: r.name,
        selected: r.id === selectedRouteId,
      })
    ),
  }

  return (
    <Source
      id={`routes-${baseCamp.id}`}
      type="geojson"
      data={geojson}
    >
      {/* Background line (wider, for hit area) */}
      <Layer
        id={`routes-bg-${baseCamp.id}`}
        type="line"
        paint={{
          'line-color': color,
          'line-width': 6,
          'line-opacity': 0.15,
        }}
      />
      {/* Main route line */}
      <Layer
        id={`routes-line-${baseCamp.id}`}
        type="line"
        paint={{
          'line-color': color,
          'line-width': [
            'case',
            ['==', ['get', 'selected'], true],
            4,
            2.5,
          ],
          'line-opacity': [
            'case',
            ['==', ['get', 'selected'], true],
            1,
            0.7,
          ],
        }}
        layout={{
          'line-cap': 'round',
          'line-join': 'round',
        }}
      />
    </Source>
  )
}

export function RouteLayers({ tripId, baseCamps }: Props) {
  return (
    <>
      {baseCamps.map((camp, i) => (
        <RouteLayerForCamp
          key={camp.id}
          tripId={tripId}
          baseCamp={camp}
          campIndex={i}
        />
      ))}
    </>
  )
}




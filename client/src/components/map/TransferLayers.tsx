import { Source, Layer } from 'react-map-gl/maplibre'
import { lineStringToGeoJSON } from '@/lib/geo'
import { TRANSFER_COLOR } from '@/lib/constants'
import type { TransferResponse } from '@/types/transfer'
import type { BaseCampResponse } from '@/types/basecamp'
import type { FeatureCollection, LineString } from 'geojson'

interface Props {
  transfers: TransferResponse[]
  baseCamps: BaseCampResponse[]
}

export function TransferLayers({ transfers, baseCamps }: Props) {
  const withGeom = transfers.filter((t) => t.routeGeom)
  if (withGeom.length === 0) return null

  const geojson: FeatureCollection<LineString> = {
    type: 'FeatureCollection',
    features: withGeom.map((t) => {
      const from = baseCamps.find((c) => c.id === t.fromCampId)
      const to = baseCamps.find((c) => c.id === t.toCampId)
      return lineStringToGeoJSON(t.routeGeom!, {
        id: t.id,
        label: `${from?.name ?? '?'} → ${to?.name ?? '?'}`,
      })
    }),
  }

  return (
    <Source id="transfers" type="geojson" data={geojson}>
      <Layer
        id="transfers-line"
        type="line"
        paint={{
          'line-color': TRANSFER_COLOR,
          'line-width': 3,
          'line-opacity': 0.6,
          'line-dasharray': [4, 3],
        }}
        layout={{
          'line-cap': 'round',
          'line-join': 'round',
        }}
      />
    </Source>
  )
}


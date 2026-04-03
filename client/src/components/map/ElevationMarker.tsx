import { Marker } from 'react-map-gl/maplibre'
import { useMapStore } from '@/stores/map-store'

export function ElevationMarker() {
  const marker = useMapStore((s) => s.elevationMarker)
  if (!marker) return null

  return (
    <Marker
      longitude={marker.longitude}
      latitude={marker.latitude}
      anchor="center"
    >
      <div className="w-4 h-4 rounded-full bg-white border-2 border-primary shadow-lg animate-pulse" />
    </Marker>
  )
}


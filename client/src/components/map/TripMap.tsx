import { useCallback, useMemo, useRef } from 'react'
import Map, {
  NavigationControl,
  type MapLayerMouseEvent,
  type MapRef,
  type ViewStateChangeEvent,
} from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MAP_STYLE } from '@/lib/constants'
import { useMapStore } from '@/stores/map-store'
import { useUIStore } from '@/stores/ui-store'
import { useAppStore } from '@/stores/app-store'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { useTransfers } from '@/hooks/use-transfers'
import { useAccommodations } from '@/hooks/use-accommodations'
import { BaseCampMarkers } from './BaseCampMarkers'
import { RouteLayers } from './RouteLayers'
import { TransferLayers } from './TransferLayers'
import { ElevationMarker } from './ElevationMarker'
import { AccommodationMarkers } from './AccommodationMarkers'
import { SidebarToggleButton } from '@/components/sidebar/Sidebar'

export function TripMap() {
  const mapRef = useRef<MapRef>(null)
  const viewState = useMapStore((s) => s.viewState)
  const setViewState = useMapStore((s) => s.setViewState)
  const setCreateCampAtLocation = useUIStore((s) => s.setCreateCampAtLocation)
  const setBottomPanel = useUIStore((s) => s.setBottomPanel)
  const tripId = useAppStore((s) => s.activeTripId)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const selectRoute = useAppStore((s) => s.selectRoute)
  const selectTransfer = useAppStore((s) => s.selectTransfer)

  const { data: baseCamps } = useBaseCamps(tripId)
  const { data: transfers } = useTransfers(tripId)
  const { data: accommodations } = useAccommodations(tripId, selectedBaseCampId)

  const interactiveLayerIds = useMemo(
    () => [
      ...(baseCamps?.map((c) => `routes-line-${c.id}`) ?? []),
      'transfers-line',
    ],
    [baseCamps]
  )

  const onMove = useCallback(
    (e: ViewStateChangeEvent) => setViewState(e.viewState),
    [setViewState]
  )

  const onDblClick = useCallback(
    (e: MapLayerMouseEvent) => {
      e.preventDefault()
      if (!tripId) return
      setCreateCampAtLocation({ lng: e.lngLat.lng, lat: e.lngLat.lat })
    },
    [tripId, setCreateCampAtLocation]
  )

  const onClick = useCallback(
    (e: MapLayerMouseEvent) => {
      const feature = e.features?.[0]
      if (!feature?.properties?.id) return

      if (feature.layer.id === 'transfers-line') {
        selectTransfer(feature.properties.id as string)
      } else {
        selectRoute(feature.properties.id as string)
        setBottomPanel('elevation')
      }
    },
    [selectRoute, selectTransfer, setBottomPanel]
  )

  return (
    <Map
      ref={mapRef}
      {...viewState}
      onMove={onMove}
      onClick={onClick}
      onDblClick={onDblClick}
      doubleClickZoom={false}
      interactiveLayerIds={interactiveLayerIds}
      mapStyle={MAP_STYLE}
      style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
      attributionControl={false}
      cursor="auto"
    >
      <NavigationControl position="top-right" />
      <SidebarToggleButton />

      {baseCamps && <BaseCampMarkers baseCamps={baseCamps} />}
      {accommodations && accommodations.length > 0 && (
        <AccommodationMarkers accommodations={accommodations} />
      )}
      {baseCamps && tripId && <RouteLayers tripId={tripId} baseCamps={baseCamps} />}
      {transfers && baseCamps && (
        <TransferLayers transfers={transfers} baseCamps={baseCamps} />
      )}
      <ElevationMarker />
    </Map>
  )
}


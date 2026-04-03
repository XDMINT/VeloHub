import { create } from 'zustand'

interface MapState {
  viewState: {
    longitude: number
    latitude: number
    zoom: number
    pitch?: number
    bearing?: number
  }
  elevationMarker: { longitude: number; latitude: number } | null
  hoveredRouteId: string | null

  setViewState: (vs: MapState['viewState']) => void
  setElevationMarker: (m: MapState['elevationMarker']) => void
  setHoveredRoute: (id: string | null) => void
  flyTo: (lng: number, lat: number, zoom?: number) => void
}

export const useMapStore = create<MapState>((set) => ({
  viewState: { longitude: 11.4, latitude: 46.7, zoom: 8 },
  elevationMarker: null,
  hoveredRouteId: null,

  setViewState: (vs) => set({ viewState: vs }),
  setElevationMarker: (m) => set({ elevationMarker: m }),
  setHoveredRoute: (id) => set({ hoveredRouteId: id }),
  flyTo: (lng, lat, zoom = 12) =>
    set({ viewState: { longitude: lng, latitude: lat, zoom } }),
}))


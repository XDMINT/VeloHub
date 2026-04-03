export const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY || ''

// Wenn kein MapTiler-Key gesetzt: kostenlose MapLibre-Demo-Karte als Fallback
export const MAP_STYLE = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/outdoor-v2/style.json?key=${MAPTILER_KEY}`
  : 'https://demotiles.maplibre.org/style.json'

export const HAS_MAPTILER_KEY = Boolean(MAPTILER_KEY)

export const DEFAULT_VIEW = {
  longitude: 11.4,
  latitude: 46.7,
  zoom: 8,
} as const

export const TRANSFER_COLOR = '#3b82f6'
export const TRANSFER_DASH = [4, 4]


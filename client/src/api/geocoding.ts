import { MAPTILER_KEY } from '@/lib/constants'
import type { GeocodingResult } from '@/types/geocoding'

export async function searchPlaces(query: string): Promise<GeocodingResult[]> {
  if (!query.trim() || query.length < 2) return []

  try {
    if (MAPTILER_KEY) {
      const res = await fetch(
        `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${MAPTILER_KEY}&limit=6&language=de`,
      )
      const data = await res.json()
      return (data.features ?? []).map((f: Record<string, unknown>) => ({
        label: (f.place_name_de as string) || (f.place_name as string),
        lng: (f.center as number[])[0]!,
        lat: (f.center as number[])[1]!,
      }))
    }

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=6&addressdetails=1`,
      { headers: { 'Accept-Language': 'de' } },
    )
    const data = await res.json()
    return (data as Record<string, string>[]).map((item) => ({
      label: item.display_name!,
      lng: parseFloat(item.lon!),
      lat: parseFloat(item.lat!),
    }))
  } catch {
    return []
  }
}


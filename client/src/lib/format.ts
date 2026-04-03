export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`
  }
  return `${Math.round(meters)} m`
}

export function formatDistanceKm(km: number): string {
  return `${km.toFixed(1)} km`
}

export function formatElevation(meters: number): string {
  return `${Math.round(meters)} hm`
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function formatDateShort(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
  })
}

export function formatWeekday(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('de-DE', { weekday: 'short' })
}

export function formatGradient(pct: number | null): string {
  if (pct === null) return '–'
  return `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`
}


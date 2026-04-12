import { useState, useEffect, useRef } from 'react'
import { Search, MapPin, X, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/stores/ui-store'
import { useAppStore } from '@/stores/app-store'
import { useMapStore } from '@/stores/map-store'
import { useCreateBaseCamp } from '@/hooks/use-basecamps'
import { MAPTILER_KEY } from '@/lib/constants'

// ── Geocoding ─────────────────────────────────────────────────────────────────

interface GeoResult {
  label: string      // vollständiger Anzeigename
  shortName: string  // kurzer Name für das Namensfeld
  lng: number
  lat: number
}

async function geocodeQuery(query: string): Promise<GeoResult[]> {
  if (!query.trim() || query.length < 2) return []
  try {
    if (MAPTILER_KEY) {
      const res = await fetch(
        `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${MAPTILER_KEY}&limit=6&language=de`,
      )
      const data = await res.json()
      return (data.features ?? []).map((f: Record<string, unknown>) => ({
        label: (f.place_name_de as string) || (f.place_name as string),
        shortName:
          (f.text_de as string) ||
          (f.text as string) ||
          ((f.place_name_de as string) || (f.place_name as string)).split(',')[0],
        lng: (f.center as number[])[0]!,
        lat: (f.center as number[])[1]!,
      }))
    } else {
      // Nominatim-Fallback (kein API-Key nötig)
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=6&addressdetails=1`,
        { headers: { 'Accept-Language': 'de' } },
      )
      const data = await res.json()
      return (data as Record<string, string>[]).map((item) => ({
        label: item.display_name!,
        shortName: item.name || item.display_name!.split(',')[0]!,
        lng: parseFloat(item.lon!),
        lat: parseFloat(item.lat!),
      }))
    }
  } catch {
    return []
  }
}

// ── Dialog ────────────────────────────────────────────────────────────────────

export function CreateBaseCampDialog() {
  const loc = useUIStore((s) => s.createCampAtLocation)
  const setLoc = useUIStore((s) => s.setCreateCampAtLocation)
  const createCampDialogOpen = useUIStore((s) => s.createCampDialogOpen)
  const closeCreateCampDialog = useUIStore((s) => s.closeCreateCampDialog)
  const tripId = useAppStore((s) => s.activeTripId)
  const flyTo = useMapStore((s) => s.flyTo)

  const isOpen = !!loc || createCampDialogOpen

  // Ausgewählter Standort (von Karte ODER Suche)
  const [pickedLocation, setPickedLocation] = useState<{
    lng: number
    lat: number
    label: string
  } | null>(null)
  const [name, setName] = useState('')
  const [arrival, setArrival] = useState('')
  const [departure, setDeparture] = useState('')

  // Geocoding
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<GeoResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const createCamp = useCreateBaseCamp(tripId ?? '')

  // Wenn via Kartenklick geöffnet: Koordinaten übernehmen
  useEffect(() => {
    if (loc) {
      setPickedLocation({
        lng: loc.lng,
        lat: loc.lat,
        label: `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`,
      })
    }
  }, [loc])

  // Beim Öffnen Datum vorbelegen, beim Schließen zurücksetzen
  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().slice(0, 10)
      const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10)
      setArrival(today)
      setDeparture(nextWeek)
      if (!loc) {
        setPickedLocation(null)
        setName('')
      }
    } else {
      setPickedLocation(null)
      setName('')
      setSearchQuery('')
      setResults([])
    }
  }, [isOpen]) // eslint-disable-line react-hooks/exhaustive-deps

  // Geocoding mit Debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setResults([])
      return
    }
    debounceRef.current = setTimeout(async () => {
      setSearchLoading(true)
      const r = await geocodeQuery(searchQuery)
      setResults(r)
      setSearchLoading(false)
    }, 350)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [searchQuery])

  const handleClose = () => closeCreateCampDialog()

  const handleSelectResult = (r: GeoResult) => {
    setPickedLocation({ lng: r.lng, lat: r.lat, label: r.label })
    setName((prev) => prev || r.shortName)
    setSearchQuery('')
    setResults([])
    flyTo(r.lng, r.lat, 12)
  }

  const handleCreate = () => {
    if (!pickedLocation || !name.trim() || !tripId) return
    createCamp.mutate(
      {
        name: name.trim(),
        location: { longitude: pickedLocation.lng, latitude: pickedLocation.lat },
        arrivalDate: arrival,
        departureDate: departure,
      },
      {
        onSuccess: (camp) => {
          useAppStore.getState().selectBaseCamp(camp.id)
          flyTo(camp.location.longitude, camp.location.latitude, 12)
          handleClose()
        },
      },
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Neues BaseCamp</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {/* ── Suche ── */}
          <div className="relative">
            <div
              className={`flex items-center gap-2 rounded-md border px-3 transition-colors ${
                searchQuery ? 'border-ring' : ''
              }`}
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ort suchen…"
                className="flex-1 py-2 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
                autoFocus={!loc}
                autoComplete="off"
              />
              {searchLoading && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
              )}
              {searchQuery && !searchLoading && (
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setResults([])
                  }}
                >
                  <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>

            {/* Ergebnisse */}
            {results.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover shadow-lg overflow-hidden">
                {results.map((r, i) => (
                  <button
                    key={i}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-accent flex items-start gap-2"
                    onClick={() => handleSelectResult(r)}
                  >
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{r.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Gewählter Standort ── */}
          {pickedLocation ? (
            <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <span className="flex-1 truncate text-muted-foreground">
                {pickedLocation.label}
              </span>
              <button
                onClick={() => {
                  setPickedLocation(null)
                  setLoc(null)
                }}
              >
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center">
              Ort suchen oder auf die Karte klicken
            </p>
          )}

          {/* ── Name ── */}
          <div className="space-y-2">
            <Label htmlFor="camp-name">Name *</Label>
            <Input
              id="camp-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Bozen"
              autoFocus={!!loc}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
          </div>

          {/* ── Datum ── */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="camp-arrival">Ankunft *</Label>
              <Input
                id="camp-arrival"
                type="date"
                value={arrival}
                onChange={(e) => setArrival(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="camp-departure">Abreise *</Label>
              <Input
                id="camp-departure"
                type="date"
                value={departure}
                onChange={(e) => setDeparture(e.target.value)}
              />
            </div>
          </div>

          {createCamp.isError && (
            <p className="text-sm text-destructive">Fehler beim Erstellen.</p>
          )}

          <Button
            onClick={handleCreate}
            disabled={!pickedLocation || !name.trim() || createCamp.isPending}
            className="w-full"
          >
            {createCamp.isPending ? 'Erstelle…' : 'BaseCamp erstellen'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}


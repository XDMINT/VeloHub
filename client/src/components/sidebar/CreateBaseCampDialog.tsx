import { useState, useEffect } from 'react'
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
import { DatePicker } from '@/components/ui/date-picker'
import { useUIStore } from '@/stores/ui-store'
import { useAppStore } from '@/stores/app-store'
import { useMapStore } from '@/stores/map-store'
import { useCreateBaseCamp } from '@/hooks/use-basecamps'
import { useGeocoding } from '@/hooks/use-geocoding'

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
  const { results, isLoading: searchLoading, setResults } = useGeocoding(searchQuery)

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

  const handleClose = () => closeCreateCampDialog()

  const handleSelectResult = (r: { label: string; lng: number; lat: number }) => {
    setPickedLocation({ lng: r.lng, lat: r.lat, label: r.label })
    setName((prev) => prev || r.label.split(',')[0] || '')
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
            <div className={`relative flex items-center ${searchQuery ? 'ring-1 ring-ring rounded-md' : ''}`}>
              <Search className="h-4 w-4 shrink-0 text-muted-foreground absolute left-3" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ort suchen…"
                className="pl-9 pr-16"
                autoFocus={!loc}
                autoComplete="off"
              />
              {searchLoading && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground absolute right-9" />
              )}
              {searchQuery && !searchLoading && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 absolute right-1"
                  onClick={() => {
                    setSearchQuery('')
                    setResults([])
                  }}
                >
                  <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                </Button>
              )}
            </div>

            {/* Ergebnisse */}
            {results.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover shadow-lg overflow-hidden">
                {results.map((r, i) => (
                  <Button
                    key={i}
                    type="button"
                    variant="ghost"
                    className="w-full justify-start px-3 py-2 h-auto text-sm"
                    onClick={() => handleSelectResult(r)}
                  >
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{r.label}</span>
                  </Button>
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
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => {
                  setPickedLocation(null)
                  setLoc(null)
                }}
              >
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
              </Button>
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
              <DatePicker value={arrival} onChange={setArrival} placeholder="Ankunft wählen" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="camp-departure">Abreise *</Label>
              <DatePicker value={departure} onChange={setDeparture} placeholder="Abreise wählen" />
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


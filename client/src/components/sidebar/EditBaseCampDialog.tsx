import { useState, useEffect, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Trash2, Plus, ExternalLink, Hotel, Search, MapPin, X, Loader2 } from 'lucide-react'
import { useUpdateBaseCamp } from '@/hooks/use-basecamps'
import {
  useAccommodations,
  useCreateAccommodation,
  useDeleteAccommodation,
} from '@/hooks/use-accommodations'
import { formatDateShort } from '@/lib/format'
import { MAPTILER_KEY } from '@/lib/constants'
import type { BaseCampResponse } from '@/types/basecamp'

interface GeoResult {
  label: string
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

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  camp: BaseCampResponse
  tripId: string
}

// ── Hotel hinzufügen (untergeordnetes Formular) ───────────────────────────────

function AddAccommodationForm({
  tripId,
  camp,
}: {
  tripId: string
  camp: BaseCampResponse
}) {
  const [name, setName] = useState('')
  const [checkIn, setCheckIn] = useState(camp.arrivalDate)
  const [checkOut, setCheckOut] = useState(camp.departureDate)
  const [bookingUrl, setBookingUrl] = useState('')
  const [pickedLocation, setPickedLocation] = useState({
    longitude: camp.location.longitude,
    latitude: camp.location.latitude,
    label: camp.name,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<GeoResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const create = useCreateAccommodation(tripId, camp.id)

  const reset = () => {
    setName('')
    setCheckIn(camp.arrivalDate)
    setCheckOut(camp.departureDate)
    setBookingUrl('')
    setPickedLocation({
      longitude: camp.location.longitude,
      latitude: camp.location.latitude,
      label: camp.name,
    })
    setSearchQuery('')
    setResults([])
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    setPickedLocation({
      longitude: camp.location.longitude,
      latitude: camp.location.latitude,
      label: camp.name,
    })
  }, [open, camp.id, camp.location.longitude, camp.location.latitude, camp.name])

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

  const handleAdd = () => {
    if (!name.trim()) return
    create.mutate(
      {
        name: name.trim(),
        location: pickedLocation,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        bookingUrl: bookingUrl.trim() || null,
      },
      { onSuccess: reset },
    )
  }

  if (!open) {
    return (
      <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => setOpen(true)}>
        <Plus className="h-3.5 w-3.5" />
        Hotel hinzufügen
      </Button>
    )
  }

  return (
    <div className="border rounded-lg p-3 space-y-3 bg-muted/30">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        Neues Hotel
      </p>

      <div className="space-y-1.5">
        <Label className="text-xs">Name *</Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="z. B. Hotel Zum Radler"
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Adresse / Ort</Label>
        <div className="relative">
          <div className={`flex items-center gap-2 rounded-md border px-3 ${searchQuery ? 'border-ring' : ''}`}>
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Hoteladresse suchen…"
              className="flex-1 py-2 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
              autoComplete="off"
            />
            {searchLoading && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
            )}
            {searchQuery && !searchLoading && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setResults([])
                }}
              >
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {results.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover shadow-lg overflow-hidden max-h-48 overflow-y-auto">
              {results.map((r, i) => (
                <button
                  key={`${r.lng}-${r.lat}-${i}`}
                  type="button"
                  className="w-full text-left px-3 py-2 text-sm hover:bg-accent flex items-start gap-2"
                  onClick={() => {
                    setPickedLocation({
                      longitude: r.lng,
                      latitude: r.lat,
                      label: r.label,
                    })
                    setSearchQuery('')
                    setResults([])
                  }}
                >
                  <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{r.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="truncate">{pickedLocation.label}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <Label className="text-xs">Check-in</Label>
          <Input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Check-out</Label>
          <Input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">
          Booking-URL{' '}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Input
          value={bookingUrl}
          onChange={(e) => setBookingUrl(e.target.value)}
          placeholder="https://booking.com/..."
        />
      </div>

      {create.isError && (
        <p className="text-xs text-destructive">Fehler beim Speichern.</p>
      )}

      <div className="flex gap-2">
        <Button size="sm" onClick={handleAdd} disabled={!name.trim() || create.isPending} className="flex-1">
          {create.isPending ? 'Speichert…' : 'Hinzufügen'}
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}>
          Abbrechen
        </Button>
      </div>
    </div>
  )
}

// ── Haupt-Dialog ─────────────────────────────────────────────────────────────

export function EditBaseCampDialog({ open, onOpenChange, camp, tripId }: Props) {
  const [name, setName] = useState(camp.name)
  const [arrival, setArrival] = useState(camp.arrivalDate)
  const [departure, setDeparture] = useState(camp.departureDate)

  // Felder neu befüllen wenn camp sich ändert (z.B. nach Speichern)
  useEffect(() => {
    setName(camp.name)
    setArrival(camp.arrivalDate)
    setDeparture(camp.departureDate)
  }, [camp])

  const updateCamp = useUpdateBaseCamp(tripId)
  const { data: accommodations } = useAccommodations(tripId, open ? camp.id : null)
  const deleteAccommodation = useDeleteAccommodation(tripId, camp.id)

  const handleSave = () => {
    if (!name.trim()) return
    updateCamp.mutate(
      {
        id: camp.id,
        data: {
          name: name.trim(),
          location: camp.location,
          arrivalDate: arrival,
          departureDate: departure,
          orderIndex: camp.orderIndex,
        },
      },
      { onSuccess: () => onOpenChange(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            BaseCamp bearbeiten
            <Badge variant="outline" className="text-xs font-normal">
              #{camp.orderIndex + 1}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="details" className="mt-1">
          <TabsList className="w-full">
            <TabsTrigger value="details" className="flex-1">
              Details
            </TabsTrigger>
            <TabsTrigger value="hotels" className="flex-1 gap-1.5">
              <Hotel className="h-3.5 w-3.5" />
              Hotels
              {accommodations && accommodations.length > 0 && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-1">
                  {accommodations.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── Tab: Details ── */}
          <TabsContent value="details" className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name *</Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="edit-arrival">Ankunft</Label>
                <Input
                  id="edit-arrival"
                  type="date"
                  value={arrival}
                  onChange={(e) => setArrival(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-departure">Abreise</Label>
                <Input
                  id="edit-departure"
                  type="date"
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                />
              </div>
            </div>

            {updateCamp.isError && (
              <p className="text-sm text-destructive">Fehler beim Speichern.</p>
            )}

            <Button
              onClick={handleSave}
              disabled={!name.trim() || updateCamp.isPending}
              className="w-full"
            >
              {updateCamp.isPending ? 'Speichert…' : 'Änderungen speichern'}
            </Button>
          </TabsContent>

          {/* ── Tab: Hotels ── */}
          <TabsContent value="hotels" className="space-y-3 pt-2">
            {/* Liste bestehender Unterkünfte */}
            {accommodations && accommodations.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Noch keine Hotels eingetragen.
              </p>
            )}

            {accommodations?.map((acc) => (
              <div
                key={acc.id}
                className="flex items-start justify-between gap-2 p-2.5 rounded-lg border bg-background"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium truncate">{acc.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateShort(acc.checkInDate)} – {formatDateShort(acc.checkOutDate)}
                  </p>
                  {acc.bookingUrl && (
                    <a
                      href={acc.bookingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary flex items-center gap-1 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="h-3 w-3" />
                      Buchung öffnen
                    </a>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    if (confirm(`„${acc.name}" löschen?`)) {
                      deleteAccommodation.mutate(acc.id)
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}

            {/* Hotel hinzufügen */}
            <AddAccommodationForm tripId={tripId} camp={camp} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}


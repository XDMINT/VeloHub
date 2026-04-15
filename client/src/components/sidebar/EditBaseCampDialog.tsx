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
import { DatePicker } from '@/components/ui/date-picker'
import { Trash2, Plus, ExternalLink, Hotel, Search, MapPin, X, Loader2, Pencil } from 'lucide-react'
import { useUpdateBaseCamp } from '@/hooks/use-basecamps'
import {
  useAccommodations,
  useCreateAccommodation,
  useDeleteAccommodation,
  useUpdateAccommodation,
} from '@/hooks/use-accommodations'
import { useGeocoding } from '@/hooks/use-geocoding'
import { formatDateShort } from '@/lib/format'
import type { BaseCampResponse } from '@/types/basecamp'
import type { AccommodationResponse } from '@/types/accommodation'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  camp: BaseCampResponse
  tripId: string
  initialTab?: 'details' | 'hotels'
  initialEditingAccommodationId?: string | null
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
  const [open, setOpen] = useState(false)
  const { results, isLoading: searchLoading, setResults } = useGeocoding(searchQuery)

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

  const handleAdd = () => {
    if (!name.trim()) return
    create.mutate(
      {
        name: name.trim(),
        location: {
          longitude: pickedLocation.longitude,
          latitude: pickedLocation.latitude,
        },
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
          <div className={`relative flex items-center ${searchQuery ? 'ring-1 ring-ring rounded-md' : ''}`}>
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Hoteladresse suchen…"
              className="pl-2 pr-16"
              autoComplete="off"
            />
            {searchLoading && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground absolute right-8" />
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

          {results.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover shadow-lg overflow-hidden max-h-48 overflow-y-auto">
              {results.map((r, i) => (
                <Button
                  key={`${r.lng}-${r.lat}-${i}`}
                  type="button"
                  variant="ghost"
                  className="w-full justify-start px-3 py-2 h-auto text-sm"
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
                </Button>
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
          <DatePicker value={checkIn} onChange={setCheckIn} placeholder="Check-in wählen" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Check-out</Label>
          <DatePicker value={checkOut} onChange={setCheckOut} placeholder="Check-out wählen" />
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

export function EditBaseCampDialog({
  open,
  onOpenChange,
  camp,
  tripId,
  initialTab = 'details',
  initialEditingAccommodationId = null,
}: Props) {
  const [name, setName] = useState(camp.name)
  const [arrival, setArrival] = useState(camp.arrivalDate)
  const [departure, setDeparture] = useState(camp.departureDate)
  const [activeTab, setActiveTab] = useState<'details' | 'hotels'>(initialTab)

  const [editingAccommodationId, setEditingAccommodationId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editCheckIn, setEditCheckIn] = useState(camp.arrivalDate)
  const [editCheckOut, setEditCheckOut] = useState(camp.departureDate)
  const [editBookingUrl, setEditBookingUrl] = useState('')
  const [editLocation, setEditLocation] = useState({
    longitude: camp.location.longitude,
    latitude: camp.location.latitude,
    label: camp.name,
  })
  const [editSearchQuery, setEditSearchQuery] = useState('')
  const { results: editResults, isLoading: editSearchLoading, setResults: setEditResults } = useGeocoding(editSearchQuery)
  const loadedEditIdRef = useRef<string | null>(null)

  // Felder neu befüllen wenn camp sich ändert (z.B. nach Speichern)
  useEffect(() => {
    setName(camp.name)
    setArrival(camp.arrivalDate)
    setDeparture(camp.departureDate)
  }, [camp])

  const updateCamp = useUpdateBaseCamp(tripId)
  const { data: accommodations } = useAccommodations(tripId, open ? camp.id : null)
  const deleteAccommodation = useDeleteAccommodation(tripId, camp.id)
  const updateAccommodation = useUpdateAccommodation(tripId, camp.id)

  useEffect(() => {
    if (!open) return
    setActiveTab(initialTab)
    setEditingAccommodationId(initialEditingAccommodationId)
  }, [open, initialTab, initialEditingAccommodationId])

  const startEditingAccommodation = (acc: AccommodationResponse) => {
    setEditingAccommodationId(acc.id)
    setEditName(acc.name)
    setEditCheckIn(acc.checkInDate)
    setEditCheckOut(acc.checkOutDate)
    setEditBookingUrl(acc.bookingUrl ?? '')
    setEditLocation({
      longitude: acc.location.longitude,
      latitude: acc.location.latitude,
      label: acc.name,
    })
    setEditSearchQuery('')
    setEditResults([])
    loadedEditIdRef.current = acc.id
  }

  const cancelEditingAccommodation = () => {
    setEditingAccommodationId(null)
    setEditSearchQuery('')
    setEditResults([])
    loadedEditIdRef.current = null
  }

  useEffect(() => {
    if (!editingAccommodationId || !accommodations) return
    if (loadedEditIdRef.current === editingAccommodationId) return
    const acc = accommodations.find((a) => a.id === editingAccommodationId)
    if (!acc) return
    startEditingAccommodation(acc)
  }, [editingAccommodationId, accommodations])

  const handleUpdateAccommodation = () => {
    if (!editingAccommodationId || !editName.trim()) return
    updateAccommodation.mutate(
      {
        id: editingAccommodationId,
        data: {
          name: editName.trim(),
          location: {
            longitude: editLocation.longitude,
            latitude: editLocation.latitude,
          },
          checkInDate: editCheckIn,
          checkOutDate: editCheckOut,
          bookingUrl: editBookingUrl.trim() || null,
        },
      },
      { onSuccess: cancelEditingAccommodation },
    )
  }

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
      <DialogContent
        className="max-w-md w-[calc(100vw-1rem)] sm:w-full rounded-xl h-[85dvh] max-h-[85dvh] p-0 gap-0 overflow-hidden flex flex-col"
        onTouchMoveCapture={(e) => e.stopPropagation()}
        onWheelCapture={(e) => e.stopPropagation()}
      >
        <DialogHeader className="px-4 pt-4 pb-3 border-b">
          <DialogTitle className="flex items-center gap-2">
            BaseCamp bearbeiten
            <Badge variant="outline" className="text-xs font-normal">
              #{camp.orderIndex + 1}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as 'details' | 'hotels')}
          className="flex-1 min-h-0 flex flex-col overflow-hidden pb-4"
        >
          <TabsList className="mx-4 mt-3 w-auto">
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
          <TabsContent value="details" className="mx-4 mt-3 space-y-4 overflow-y-auto pr-1 pb-1">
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
                <DatePicker value={arrival} onChange={setArrival} placeholder="Ankunft wählen" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-departure">Abreise</Label>
                <DatePicker value={departure} onChange={setDeparture} placeholder="Abreise wählen" />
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
          <TabsContent value="hotels" className="mx-4 mt-3 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
            {/* Liste bestehender Unterkünfte */}
            {accommodations && accommodations.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Noch keine Hotels eingetragen.
              </p>
            )}

            {accommodations?.map((acc) => (
              <div key={acc.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2 p-2.5 rounded-lg border bg-background">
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
                  <div className="flex gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-foreground"
                      onClick={() => startEditingAccommodation(acc)}
                      title="Hotel bearbeiten"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        if (confirm(`„${acc.name}" löschen?`)) {
                          deleteAccommodation.mutate(acc.id)
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {editingAccommodationId === acc.id && (
                  <div className="border rounded-lg p-3 space-y-3 bg-muted/30">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Hotel bearbeiten
                </p>

                <div className="space-y-1.5">
                  <Label className="text-xs">Name *</Label>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Hotelname"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Adresse / Ort</Label>
                  <div className="relative">
                    <div className={`relative flex items-center ${editSearchQuery ? 'ring-1 ring-ring rounded-md' : ''}`}>
                      <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <Input
                        value={editSearchQuery}
                        onChange={(e) => setEditSearchQuery(e.target.value)}
                        placeholder="Hoteladresse suchen…"
                        className="pl-2 pr-16"
                        autoComplete="off"
                      />
                      {editSearchLoading && (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground absolute right-8" />
                      )}
                      {editSearchQuery && !editSearchLoading && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 absolute right-1"
                          onClick={() => {
                            setEditSearchQuery('')
                            setEditResults([])
                          }}
                        >
                          <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                        </Button>
                      )}
                    </div>

                    {editResults.length > 0 && (
                      <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover shadow-lg overflow-hidden max-h-48 overflow-y-auto">
                        {editResults.map((r, i) => (
                          <Button
                            key={`${r.lng}-${r.lat}-${i}`}
                            type="button"
                            variant="ghost"
                            className="w-full justify-start px-3 py-2 h-auto text-sm"
                            onClick={() => {
                              setEditLocation({
                                longitude: r.lng,
                                latitude: r.lat,
                                label: r.label,
                              })
                              setEditSearchQuery('')
                              setEditResults([])
                            }}
                          >
                            <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                            <span className="truncate">{r.label}</span>
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">{editLocation.label}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Check-in</Label>
                    <DatePicker value={editCheckIn} onChange={setEditCheckIn} placeholder="Check-in wählen" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Check-out</Label>
                    <DatePicker value={editCheckOut} onChange={setEditCheckOut} placeholder="Check-out wählen" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Booking-URL</Label>
                  <Input
                    value={editBookingUrl}
                    onChange={(e) => setEditBookingUrl(e.target.value)}
                    placeholder="https://booking.com/..."
                  />
                </div>

                {updateAccommodation.isError && (
                  <p className="text-xs text-destructive">Fehler beim Speichern.</p>
                )}

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleUpdateAccommodation}
                    disabled={!editName.trim() || updateAccommodation.isPending}
                    className="flex-1"
                  >
                    {updateAccommodation.isPending ? 'Speichert…' : 'Hotel speichern'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={cancelEditingAccommodation}>
                    Abbrechen
                  </Button>
                </div>
                  </div>
                )}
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


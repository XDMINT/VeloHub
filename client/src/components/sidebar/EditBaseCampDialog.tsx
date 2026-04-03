import { useState, useEffect } from 'react'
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
import { Trash2, Plus, ExternalLink, Hotel } from 'lucide-react'
import { useUpdateBaseCamp } from '@/hooks/use-basecamps'
import {
  useAccommodations,
  useCreateAccommodation,
  useDeleteAccommodation,
} from '@/hooks/use-accommodations'
import { formatDateShort } from '@/lib/format'
import type { BaseCampResponse } from '@/types/basecamp'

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
  const [open, setOpen] = useState(false)

  const create = useCreateAccommodation(tripId, camp.id)

  const reset = () => {
    setName('')
    setCheckIn(camp.arrivalDate)
    setCheckOut(camp.departureDate)
    setBookingUrl('')
    setOpen(false)
  }

  const handleAdd = () => {
    if (!name.trim()) return
    create.mutate(
      {
        name: name.trim(),
        location: camp.location,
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


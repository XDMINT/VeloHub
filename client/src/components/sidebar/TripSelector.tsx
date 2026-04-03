import { useState } from 'react'
import { Plus, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTrips, useCreateTrip } from '@/hooks/use-trips'
import { useAppStore } from '@/stores/app-store'
import { useTrip } from '@/hooks/use-trips'

export function TripSelector() {
  const [open, setOpen] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')

  const tripId = useAppStore((s) => s.activeTripId)
  const setActiveTrip = useAppStore((s) => s.setActiveTrip)
  const { data: trips } = useTrips()
  const { data: activeTrip } = useTrip(tripId)
  const createTrip = useCreateTrip()

  const handleCreate = () => {
    if (!name.trim()) return
    createTrip.mutate(
      { name: name.trim(), description: desc.trim() || null },
      {
        onSuccess: (trip) => {
          setActiveTrip(trip.id)
          setName('')
          setDesc('')
          setOpen(false)
        },
      }
    )
  }

  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <div className="relative flex-1 min-w-0">
        <Button
          variant="ghost"
          className="w-full justify-start text-left h-auto py-1 px-2 font-semibold truncate"
          onClick={() => setListOpen(!listOpen)}
        >
          <span className="truncate">{activeTrip?.name ?? 'Trip wählen…'}</span>
          <ChevronDown className="h-3 w-3 ml-1 shrink-0" />
        </Button>

        {listOpen && (
          <div className="absolute top-full left-0 mt-1 w-full bg-background border rounded-lg shadow-lg z-50 py-1">
            {trips?.map((t) => (
              <button
                key={t.id}
                className="w-full text-left px-3 py-2 text-sm hover:bg-accent transition-colors truncate"
                onClick={() => {
                  setActiveTrip(t.id)
                  setListOpen(false)
                }}
              >
                {t.name}
              </button>
            ))}
            {(!trips || trips.length === 0) && (
              <p className="px-3 py-2 text-sm text-muted-foreground">Keine Trips vorhanden</p>
            )}
          </div>
        )}
      </div>

      <Button variant="outline" size="icon" onClick={() => setOpen(true)} className="shrink-0">
        <Plus className="h-4 w-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Neuer Trip</DialogTitle>
            <DialogDescription>Erstelle einen neuen Radreise-Trip.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="trip-name">Name *</Label>
              <Input
                id="trip-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="z. B. Südtirol 2026"
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trip-desc">Beschreibung</Label>
              <Input
                id="trip-desc"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <Button
              onClick={handleCreate}
              disabled={!name.trim() || createTrip.isPending}
              className="w-full"
            >
              {createTrip.isPending ? 'Erstelle…' : 'Trip erstellen'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}


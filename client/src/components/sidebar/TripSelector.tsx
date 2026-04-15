import { useEffect, useRef, useState } from 'react'
import { Plus, ChevronDown, Pencil, Trash2 } from 'lucide-react'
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
import { useTrips, useCreateTrip, useUpdateTrip, useDeleteTrip } from '@/hooks/use-trips'
import { useAppStore } from '@/stores/app-store'
import { useTrip } from '@/hooks/use-trips'
import type { TripResponse } from '@/types/trip'

export function TripSelector() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [renameOpen, setRenameOpen] = useState(false)
  const [tripToEdit, setTripToEdit] = useState<TripResponse | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')

  const tripId = useAppStore((s) => s.activeTripId)
  const setActiveTrip = useAppStore((s) => s.setActiveTrip)
  const { data: trips } = useTrips()
  const { data: activeTrip } = useTrip(tripId)
  const createTrip = useCreateTrip()
  const updateTrip = useUpdateTrip()
  const deleteTrip = useDeleteTrip()

  useEffect(() => {
    if (!listOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target || !containerRef.current?.contains(target)) {
        setListOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [listOpen])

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

  const openRename = (trip: TripResponse) => {
    setTripToEdit(trip)
    setEditName(trip.name)
    setEditDesc(trip.description ?? '')
    setRenameOpen(true)
  }

  const handleRename = () => {
    if (!tripToEdit || !editName.trim()) return
    updateTrip.mutate(
      {
        id: tripToEdit.id,
        data: {
          name: editName.trim(),
          description: editDesc.trim() || null,
        },
      },
      {
        onSuccess: (updated) => {
          if (tripId === updated.id) {
            setActiveTrip(updated.id)
          }
          setRenameOpen(false)
          setTripToEdit(null)
        },
      },
    )
  }

  const handleDelete = (id: string) => {
    const toDelete = trips?.find((t) => t.id === id)
    if (!toDelete) return
    if (!confirm(`Trip „${toDelete.name}“ löschen?`)) return

    deleteTrip.mutate(id, {
      onSuccess: () => {
        if (tripId === id) {
          const next = trips?.find((t) => t.id !== id)
          setActiveTrip(next?.id ?? null)
        }
      },
    })
  }

  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <div ref={containerRef} className="relative flex-1 min-w-0">
        <Button
          variant="ghost"
          className="w-full justify-between text-left h-auto py-1.5 px-2 font-semibold"
          onClick={() => setListOpen(!listOpen)}
        >
          <span className="truncate pr-2">{activeTrip?.name ?? 'Trip wählen…'}</span>
          <ChevronDown className="h-3 w-3 ml-1 shrink-0" />
        </Button>

        {listOpen && (
          <div className="absolute top-full left-0 mt-1 w-full bg-background border rounded-lg shadow-lg z-50 py-1 max-h-72 overflow-y-auto overflow-x-hidden">
            {trips?.map((t) => (
              <div key={t.id} className="group relative flex items-center gap-1 px-1 py-0.5 min-w-0">
                <Button
                  type="button"
                  variant="ghost"
                  className="flex-1 justify-start text-left text-sm h-9 px-2 min-w-0 md:pr-16"
                  onClick={() => {
                    setActiveTrip(t.id)
                    setListOpen(false)
                  }}
                >
                  <span className="truncate">{t.name}</span>
                </Button>

                {/* Mobile: Aktionen immer sichtbar */}
                <div className="flex items-center gap-0.5 md:hidden">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    title="Trip umbenennen"
                    onClick={() => {
                      openRename(t)
                      setListOpen(false)
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                    title="Trip löschen"
                    onClick={() => handleDelete(t.id)}
                    disabled={deleteTrip.isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Desktop: Aktionen erst bei Hover/Fokus sichtbar */}
                <div className="hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    title="Trip umbenennen"
                    onClick={() => {
                      openRename(t)
                      setListOpen(false)
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    title="Trip löschen"
                    onClick={() => handleDelete(t.id)}
                    disabled={deleteTrip.isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
            {(!trips || trips.length === 0) && (
              <p className="px-3 py-2 text-sm text-muted-foreground">Keine Trips vorhanden</p>
            )}

            {tripId && (
              <>
                <div className="my-1 border-t" />
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start text-left text-sm h-9 px-3"
                  onClick={() => {
                    setListOpen(false)
                    setOpen(true)
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-2" />
                  Trip erstellen
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {!tripId && (
        <Button variant="outline" size="icon" onClick={() => setOpen(true)} className="shrink-0">
          <Plus className="h-4 w-4" />
        </Button>
      )}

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

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Trip umbenennen</DialogTitle>
            <DialogDescription>Bearbeite Name und optionale Beschreibung.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="trip-edit-name">Name *</Label>
              <Input
                id="trip-edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="z. B. Südtirol 2026"
                onKeyDown={(e) => e.key === 'Enter' && handleRename()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trip-edit-desc">Beschreibung</Label>
              <Input
                id="trip-edit-desc"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <Button
              onClick={handleRename}
              disabled={!editName.trim() || updateTrip.isPending}
              className="w-full"
            >
              {updateTrip.isPending ? 'Speichere…' : 'Änderungen speichern'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}


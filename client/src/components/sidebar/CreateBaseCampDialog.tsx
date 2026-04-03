import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/stores/ui-store'
import { useAppStore } from '@/stores/app-store'
import { useCreateBaseCamp } from '@/hooks/use-basecamps'

export function CreateBaseCampDialog() {
  const loc = useUIStore((s) => s.createCampAtLocation)
  const setLoc = useUIStore((s) => s.setCreateCampAtLocation)
  const tripId = useAppStore((s) => s.activeTripId)

  const [name, setName] = useState('')
  const [arrival, setArrival] = useState('')
  const [departure, setDeparture] = useState('')

  const createCamp = useCreateBaseCamp(tripId ?? '')

  useEffect(() => {
    if (loc) {
      setName('')
      const today = new Date().toISOString().slice(0, 10)
      const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
      setArrival(today)
      setDeparture(nextWeek)
    }
  }, [loc])

  const handleCreate = () => {
    if (!loc || !name.trim() || !tripId) return
    createCamp.mutate(
      {
        name: name.trim(),
        location: { longitude: loc.lng, latitude: loc.lat },
        arrivalDate: arrival,
        departureDate: departure,
      },
      {
        onSuccess: (camp) => {
          useAppStore.getState().selectBaseCamp(camp.id)
          setLoc(null)
        },
      }
    )
  }

  return (
    <Dialog open={!!loc} onOpenChange={(open) => !open && setLoc(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Neues BaseCamp</DialogTitle>
          <DialogDescription>
            Position: {loc?.lng.toFixed(4)}, {loc?.lat.toFixed(4)}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="camp-name">Name *</Label>
            <Input
              id="camp-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Bozen"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
          </div>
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
          <Button
            onClick={handleCreate}
            disabled={!name.trim() || createCamp.isPending}
            className="w-full"
          >
            {createCamp.isPending ? 'Erstelle…' : 'BaseCamp erstellen'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}


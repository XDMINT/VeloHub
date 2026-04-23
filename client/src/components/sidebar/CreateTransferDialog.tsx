import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useCreateTransfer } from '@/hooks/use-transfers'
import type { BaseCampResponse } from '@/types/basecamp'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  tripId: string
  baseCamps: BaseCampResponse[]
}

export function CreateTransferDialog({ open, onOpenChange, tripId, baseCamps }: Props) {
  const sorted = [...baseCamps].sort((a, b) => a.orderIndex - b.orderIndex)

  const [fromCampId, setFromCampId] = useState('')
  const [toCampId, setToCampId] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')

  const createTransfer = useCreateTransfer(tripId)

  // Reset when dialog opens
  useEffect(() => {
    if (open) {
      setFromCampId(sorted[0]?.id ?? '')
      setToCampId(sorted[1]?.id ?? '')
      setScheduledDate('')
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const fromCamp = sorted.find((c) => c.id === fromCampId)
  const validToCamps = sorted.filter(
    (c) => c.id !== fromCampId && (fromCamp ? c.orderIndex > fromCamp.orderIndex : true)
  )

  // Auto-select first valid toCamp when fromCamp changes
  useEffect(() => {
    if (validToCamps.length > 0 && !validToCamps.find((c) => c.id === toCampId)) {
      setToCampId(validToCamps[0]?.id ?? '')
    }
  }, [fromCampId]) // eslint-disable-line react-hooks/exhaustive-deps

  const canSubmit = fromCampId && toCampId && fromCampId !== toCampId && !createTransfer.isPending

  const backendErrorMessage = (() => {
    if (!createTransfer.isError) return null
    const err = createTransfer.error as {
      response?: { data?: { message?: string } }
      message?: string
    }
    return err.response?.data?.message ?? err.message ?? 'Transfer konnte nicht erstellt werden.'
  })()

  const handleCreate = () => {
    if (!canSubmit) return
    createTransfer.mutate(
      {
        fromCampId,
        toCampId,
        scheduledDate: scheduledDate || null,
      },
      {
        onSuccess: () => onOpenChange(false),
      }
    )
  }

  const selectClass =
    'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm ' +
    'focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer erstellen</DialogTitle>
          <DialogDescription>
            Die Autoroute wird automatisch über OpenRouteService berechnet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {sorted.length < 2 && (
            <p className="text-sm text-muted-foreground">
              Mindestens 2 BaseCamps nötig, um einen Transfer zu erstellen.
            </p>
          )}

          {sorted.length >= 2 && (
            <>
              {/* Von */}
              <div className="space-y-2">
                <Label>Von</Label>
                <select
                  className={selectClass}
                  value={fromCampId}
                  onChange={(e) => setFromCampId(e.target.value)}
                >
                  {sorted.map((c) => (
                    <option key={c.id} value={c.id}>
                      #{c.orderIndex + 1} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nach */}
              <div className="space-y-2">
                <Label>Nach</Label>
                <select
                  className={selectClass}
                  value={toCampId}
                  onChange={(e) => setToCampId(e.target.value)}
                  disabled={validToCamps.length === 0}
                >
                  {validToCamps.map((c) => (
                    <option key={c.id} value={c.id}>
                      #{c.orderIndex + 1} {c.name}
                    </option>
                  ))}
                </select>
                {validToCamps.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Kein späteres BaseCamp verfügbar.
                  </p>
                )}
              </div>

              {/* Datum (optional) */}
              <div className="space-y-2">
                <Label htmlFor="transfer-date">
                  Datum{' '}
                  <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Input
                  id="transfer-date"
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={fromCamp?.arrivalDate}
                  max={fromCamp?.departureDate}
                />
                {fromCamp && (
                  <p className="text-xs text-muted-foreground">
                    Gueltiger Zeitraum: {fromCamp.arrivalDate} bis {fromCamp.departureDate}
                  </p>
                )}
              </div>

              {/* Fehler */}
              {backendErrorMessage && <p className="text-sm text-destructive">{backendErrorMessage}</p>}

              <Button
                onClick={handleCreate}
                disabled={!canSubmit}
                className="w-full"
              >
                {createTransfer.isPending
                  ? 'Berechne Route…'
                  : 'Transfer & Route berechnen'}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}



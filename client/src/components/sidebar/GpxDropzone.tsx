import { useCallback, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useImportGpx } from '@/hooks/use-cycling-routes'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { useCyclingRoutes } from '@/hooks/use-cycling-routes'

function campPlanningDates(arrivalDate: string, departureDate: string): string[] {
  const dates: string[] = []
  let current = arrivalDate
  while (current < departureDate) {
    dates.push(current)
    const [y, m, d] = current.split('-').map(Number) as [number, number, number]
    const next = new Date(y, m - 1, d + 1)
    current = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
  }
  return dates
}

export function GpxDropzone() {
  const tripId = useAppStore((s) => s.activeTripId)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const [isDragging, setIsDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const { data: baseCamps } = useBaseCamps(tripId)
  const { data: routes } = useCyclingRoutes(tripId, selectedBaseCampId)

  // Use the selected camp, or we'll need one to be selected
  const importGpx = useImportGpx(
    tripId ?? '',
    selectedBaseCampId ?? ''
  )

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || !selectedBaseCampId || !tripId) return

      const selectedCamp = baseCamps?.find((camp) => camp.id === selectedBaseCampId)
      const allCampDates = selectedCamp
        ? campPlanningDates(selectedCamp.arrivalDate, selectedCamp.departureDate)
        : []
      const blockedDates = new Set<string>([
        ...(routes?.map((route) => route.scheduledDate).filter((d): d is string => !!d) ?? []),
        ...(selectedCamp?.restDays.map((rd) => rd.date) ?? []),
      ])
      const freeDates = allCampDates.filter((date) => !blockedDates.has(date))

      let plannedIdx = 0
      Array.from(files).forEach((file) => {
        if (file.name.endsWith('.gpx')) {
          const scheduledDate = freeDates[plannedIdx] ?? undefined
          if (scheduledDate) plannedIdx += 1
          importGpx.mutate({ file, scheduledDate })
        }
      })
    },
    [baseCamps, importGpx, routes, selectedBaseCampId, tripId]
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles]
  )

  if (!selectedBaseCampId) {
    return (
      <div className="rounded-xl border-2 border-dashed border-muted-foreground/20 p-4 text-center text-xs text-muted-foreground">
        <Upload className="h-5 w-5 mx-auto mb-1 opacity-40" />
        Wähle zuerst ein BaseCamp aus, um GPX-Dateien zu importieren.
      </div>
    )
  }

  return (
    <div
      className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors cursor-pointer ${
        isDragging
          ? 'border-primary bg-primary/5'
          : 'border-muted-foreground/25 hover:border-muted-foreground/40'
      }`}
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      onClick={() => fileRef.current?.click()}
    >
      <input
        ref={fileRef}
        type="file"
        accept=".gpx"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Upload className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
      <p className="text-xs text-muted-foreground">
        {importGpx.isPending
          ? 'Importiere…'
          : 'GPX-Datei hierher ziehen oder klicken (wird automatisch eingeplant)'}
      </p>
    </div>
  )
}


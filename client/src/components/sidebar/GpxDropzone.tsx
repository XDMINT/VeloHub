import { useCallback, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useImportGpx } from '@/hooks/use-cycling-routes'

export function GpxDropzone() {
  const tripId = useAppStore((s) => s.activeTripId)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const [isDragging, setIsDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Use the selected camp, or we'll need one to be selected
  const importGpx = useImportGpx(
    tripId ?? '',
    selectedBaseCampId ?? ''
  )

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || !selectedBaseCampId || !tripId) return
      Array.from(files).forEach((file) => {
        if (file.name.endsWith('.gpx')) {
          importGpx.mutate({ file })
        }
      })
    },
    [importGpx, selectedBaseCampId, tripId]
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
          : 'GPX-Datei hierher ziehen oder klicken'}
      </p>
    </div>
  )
}


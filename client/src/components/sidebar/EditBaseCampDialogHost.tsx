import { useAppStore } from '@/stores/app-store'
import { useUIStore } from '@/stores/ui-store'
import { useBaseCamp } from '@/hooks/use-basecamps'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { EditBaseCampDialog } from './EditBaseCampDialog'

export function EditBaseCampDialogHost() {
  const tripId = useAppStore((s) => s.activeTripId)
  const baseCampId = useUIStore((s) => s.editCampDialogBaseCampId)
  const tab = useUIStore((s) => s.editCampDialogTab)
  const accommodationId = useUIStore((s) => s.editCampDialogAccommodationId)
  const closeEditCampDialog = useUIStore((s) => s.closeEditCampDialog)

  const { data: camps } = useBaseCamps(tripId)
  const campFromList = camps?.find((c) => c.id === baseCampId)
  const { data: campFromDetail } = useBaseCamp(tripId, campFromList ? null : baseCampId)
  const camp = campFromList ?? campFromDetail

  if (!tripId || !baseCampId || !camp) return null

  return (
    <EditBaseCampDialog
      open={true}
      onOpenChange={(open) => {
        if (!open) closeEditCampDialog()
      }}
      camp={camp}
      tripId={tripId}
      initialTab={tab}
      initialEditingAccommodationId={accommodationId}
    />
  )
}


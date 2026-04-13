import { Marker } from 'react-map-gl/maplibre'
import { Building2 } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useUIStore } from '@/stores/ui-store'
import type { AccommodationResponse } from '@/types/accommodation'

interface Props {
  accommodations: AccommodationResponse[]
}

export function AccommodationMarkers({ accommodations }: Props) {
  const selectBaseCamp = useAppStore((s) => s.selectBaseCamp)
  const openEditCampDialog = useUIStore((s) => s.openEditCampDialog)

  return (
    <>
      {accommodations.map((acc) => (
        <Marker
          key={acc.id}
          longitude={acc.location.longitude}
          latitude={acc.location.latitude}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation()
            selectBaseCamp(acc.baseCampId)
            openEditCampDialog(acc.baseCampId, {
              tab: 'hotels',
              accommodationId: acc.id,
            })
          }}
        >
          <div className="flex flex-col items-center cursor-pointer group">
            <span className="text-[10px] font-medium bg-background/90 backdrop-blur px-1.5 py-0.5 rounded shadow mb-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap max-w-36 truncate">
              {acc.name}
            </span>
            <div className="w-6 h-6 rounded-full bg-blue-600/90 border border-white shadow-md flex items-center justify-center group-hover:scale-110 transition-transform">
              <Building2 className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </Marker>
      ))}
    </>
  )
}


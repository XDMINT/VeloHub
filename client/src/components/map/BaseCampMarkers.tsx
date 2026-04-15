import { Marker, Popup } from 'react-map-gl/maplibre'
import { MapPin } from 'lucide-react'
import { useState } from 'react'
import { useAppStore } from '@/stores/app-store'
import { useMapStore } from '@/stores/map-store'
import type { BaseCampResponse } from '@/types/basecamp'
import { formatDateShort } from '@/lib/format'
import { getRouteColor } from '@/lib/geo'

interface Props {
  baseCamps: BaseCampResponse[]
}

export function BaseCampMarkers({ baseCamps }: Props) {
  const [popupId, setPopupId] = useState<string | null>(null)
  const selectedBaseCampId = useAppStore((s) => s.selectedBaseCampId)
  const selectBaseCamp = useAppStore((s) => s.selectBaseCamp)
  const flyTo = useMapStore((s) => s.flyTo)

  return (
    <>
      {baseCamps.map((camp, i) => (
        (() => {
          const isSelected = selectedBaseCampId === camp.id
          return (
        <Marker
          key={camp.id}
          longitude={camp.location.longitude}
          latitude={camp.location.latitude}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation()
            selectBaseCamp(camp.id)
            flyTo(camp.location.longitude, camp.location.latitude, 12)
            setPopupId(camp.id)
          }}
        >
          <div className="flex flex-col items-center cursor-pointer group">
            <span className={`text-xs font-bold bg-background/90 backdrop-blur px-1.5 py-0.5 rounded shadow mb-0.5 transition-opacity whitespace-nowrap ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              {camp.name}
            </span>
            <MapPin
              className={`drop-shadow-md transition-transform ${isSelected ? 'w-9 h-9 scale-110' : 'w-7 h-7 group-hover:scale-110'}`}
              style={{ color: getRouteColor(i) }}
              fill={getRouteColor(i)}
              strokeWidth={1.5}
              stroke="white"
            />
          </div>
        </Marker>
          )
        })()
      ))}

      {popupId && (() => {
        const camp = baseCamps.find((c) => c.id === popupId)
        if (!camp) return null
        return (
          <Popup
            longitude={camp.location.longitude}
            latitude={camp.location.latitude}
            anchor="top"
            onClose={() => setPopupId(null)}
            closeButton={true}
            closeOnClick={false}
            className="[&_.maplibregl-popup-content]:rounded-lg [&_.maplibregl-popup-content]:p-3 [&_.maplibregl-popup-content]:shadow-lg"
          >
            <div className="min-w-[140px]">
              <h3 className="font-semibold text-sm">{camp.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDateShort(camp.arrivalDate)} – {formatDateShort(camp.departureDate)}
              </p>
            </div>
          </Popup>
        )
      })()}
    </>
  )
}


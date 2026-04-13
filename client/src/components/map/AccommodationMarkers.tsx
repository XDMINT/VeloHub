import { Marker, Popup } from 'react-map-gl/maplibre'
import { Building2 } from 'lucide-react'
import { useState } from 'react'
import { formatDateShort } from '@/lib/format'
import type { AccommodationResponse } from '@/types/accommodation'

interface Props {
  accommodations: AccommodationResponse[]
}

export function AccommodationMarkers({ accommodations }: Props) {
  const [popupId, setPopupId] = useState<string | null>(null)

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
            setPopupId(acc.id)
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

      {popupId && (() => {
        const acc = accommodations.find((a) => a.id === popupId)
        if (!acc) return null

        return (
          <Popup
            longitude={acc.location.longitude}
            latitude={acc.location.latitude}
            anchor="top"
            onClose={() => setPopupId(null)}
            closeButton={true}
            closeOnClick={false}
            className="[&_.maplibregl-popup-content]:rounded-lg [&_.maplibregl-popup-content]:p-3 [&_.maplibregl-popup-content]:shadow-lg"
          >
            <div className="min-w-[180px] max-w-[260px]">
              <h3 className="font-semibold text-sm break-words">{acc.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDateShort(acc.checkInDate)} - {formatDateShort(acc.checkOutDate)}
              </p>
              {acc.bookingUrl && (
                <a
                  href={acc.bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-primary underline break-all"
                >
                  Buchung oeffnen
                </a>
              )}
            </div>
          </Popup>
        )
      })()}
    </>
  )
}


import { ScrollArea } from '@/components/ui/scroll-area'
import { useAppStore } from '@/stores/app-store'
import { useBaseCamps } from '@/hooks/use-basecamps'
import { BaseCampCard } from './BaseCampCard'
import { TripSelector } from './TripSelector'
import { GpxDropzone } from './GpxDropzone'
import { Button } from '@/components/ui/button'
import { PanelLeftClose, PanelLeft, BarChart3 } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'

/** Floating open-button shown on the map when sidebar is closed */
export function SidebarToggleButton() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  if (sidebarOpen) return null
  return (
    <div className="absolute top-3 left-3 z-10">
      <Button
        variant="outline"
        size="icon"
        onClick={toggleSidebar}
        className="bg-background/90 backdrop-blur shadow-md"
        title="Sidebar öffnen"
      >
        <PanelLeft className="h-4 w-4" />
      </Button>
    </div>
  )
}

export function Sidebar() {
  const tripId = useAppStore((s) => s.activeTripId)
  const { data: baseCamps, isLoading } = useBaseCamps(tripId)
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const setBottomPanel = useUIStore((s) => s.setBottomPanel)

  if (!sidebarOpen) return null

  return (
    <div className="w-80 border-r bg-background flex flex-col h-full shadow-xl md:shadow-none">
      {/* Header */}
      <div className="p-3 border-b flex items-center justify-between">
        <TripSelector />
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setBottomPanel('stats')}
            title="Statistiken"
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleSidebar} title="Sidebar schließen">
            <PanelLeftClose className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* BaseCamp List */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-3">
          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          )}
          {!isLoading && !tripId && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <p className="font-medium mb-1">Willkommen bei VeloHub 🚴</p>
              <p>Erstelle oben einen neuen Trip,</p>
              <p>um loszuplanen.</p>
            </div>
          )}
          {baseCamps && baseCamps.length === 0 && tripId && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <p className="font-medium mb-1">Noch keine BaseCamps</p>
              <p>Doppelklicke auf die Karte,</p>
              <p>um ein BaseCamp zu erstellen.</p>
            </div>
          )}
          {baseCamps?.map((camp, i) => (
            <BaseCampCard key={camp.id} camp={camp} index={i} />
          ))}

          {/* GPX Upload */}
          {tripId && baseCamps && baseCamps.length > 0 && (
            <GpxDropzone />
          )}
        </div>
      </ScrollArea>
    </div>
  )
}


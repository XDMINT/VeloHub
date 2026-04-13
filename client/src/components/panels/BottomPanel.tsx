import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useUIStore } from '@/stores/ui-store'
import { ElevationProfile } from './ElevationProfile'
import { StatsPanel } from './StatsPanel'
import { ItineraryPanel } from './ItineraryPanel'

export function BottomPanel() {
  const panel = useUIStore((s) => s.bottomPanel)
  const setPanel = useUIStore((s) => s.setBottomPanel)

  if (!panel) return null

  return (
    <div className="border-t bg-background">
      <Tabs value={panel} onValueChange={(v) => setPanel(v as 'elevation' | 'stats' | 'itinerary')}>
        <div className="flex items-center justify-between px-3 pt-2">
          <TabsList className="h-8">
            <TabsTrigger value="elevation" className="text-xs">Höhenprofil</TabsTrigger>
            <TabsTrigger value="stats" className="text-xs">Statistiken</TabsTrigger>
            <TabsTrigger value="itinerary" className="text-xs">Reiseplan</TabsTrigger>
          </TabsList>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setPanel(null)}>
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>

        <TabsContent value="elevation" className="px-3 pb-3 mt-0">
          <ElevationProfile />
        </TabsContent>
        <TabsContent value="stats" className="px-3 pb-3 mt-0">
          <StatsPanel />
        </TabsContent>
        <TabsContent value="itinerary" className="px-3 pb-3 mt-0">
          <ItineraryPanel />
        </TabsContent>
      </Tabs>
    </div>
  )
}



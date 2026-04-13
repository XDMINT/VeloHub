import { Layers, X } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { useUIStore } from '@/stores/ui-store'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SidebarContent } from '@/components/sidebar/Sidebar'
import { StatsPanel } from '@/components/panels/StatsPanel'

export function MobilePlannerSheet() {
  const tripId = useAppStore((s) => s.activeTripId)
  const open = useUIStore((s) => s.mobilePlannerOpen)
  const tab = useUIStore((s) => s.mobilePlannerTab)
  const setOpen = useUIStore((s) => s.setMobilePlannerOpen)
  const setTab = useUIStore((s) => s.setMobilePlannerTab)

  return (
    <>
      {!open && (
        <div className="fixed top-3 left-3 z-20 md:hidden">
          <Button
            variant="outline"
            onClick={() => setOpen(true)}
            className="bg-background/90 backdrop-blur shadow-md h-9 px-3 gap-1.5"
            title="Planung öffnen"
          >
            <Layers className="h-4 w-4" />
            Planung
          </Button>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-30 md:hidden bg-black/35" onClick={() => setOpen(false)} />
      )}

      {open && (
        <div className="fixed inset-x-0 bottom-0 z-40 md:hidden bg-background border-t rounded-t-2xl shadow-2xl max-h-[88dvh] flex flex-col">
          <div className="flex justify-center pt-2">
            <div className="h-1.5 w-12 rounded-full bg-muted-foreground/20" />
          </div>

          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{tripId ? 'Planung' : 'Kein Trip ausgewählt'}</p>
              <p className="text-xs text-muted-foreground">Touren, BaseCamps, Transfers und Upload</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as 'planner' | 'stats')} className="flex-1 min-h-0 flex flex-col">
            <TabsList className="mx-3 mt-2 grid grid-cols-2">
              <TabsTrigger value="planner">Planung</TabsTrigger>
              <TabsTrigger value="stats">Statistik</TabsTrigger>
            </TabsList>

            <TabsContent value="planner" className="flex-1 min-h-0 mt-2">
              <SidebarContent mode="mobile" onClose={() => setOpen(false)} />
            </TabsContent>

            <TabsContent value="stats" className="flex-1 min-h-0 mt-2 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] overflow-y-auto">
              <StatsPanel />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </>
  )
}


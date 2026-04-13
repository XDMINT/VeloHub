import { Sidebar } from '@/components/sidebar/Sidebar'
import { TripMap } from '@/components/map/TripMap'
import { BottomPanel } from '@/components/panels/BottomPanel'
import { CreateBaseCampDialog } from '@/components/sidebar/CreateBaseCampDialog'
import { EditBaseCampDialogHost } from '@/components/sidebar/EditBaseCampDialogHost'
import { MobileBottomSheet } from './MobileBottomSheet'
import { MobilePlannerSheet } from './MobilePlannerSheet'
import { useUIStore } from '@/stores/ui-store'
import { HAS_MAPTILER_KEY } from '@/lib/constants'
import { Info } from 'lucide-react'
import { useEffect } from 'react'

function MapTilerBanner() {
  if (HAS_MAPTILER_KEY) return null
  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 bg-amber-50 border border-amber-300 text-amber-800 rounded-lg px-3 py-1.5 text-xs shadow flex items-center gap-2 whitespace-nowrap pointer-events-auto">
      <Info className="h-3.5 w-3.5 shrink-0" />
      Demo-Karte aktiv –{' '}
      <a
        href="https://cloud.maptiler.com/account/keys/"
        target="_blank"
        rel="noreferrer"
        className="underline font-medium"
      >
        MapTiler-Key in .env eintragen
      </a>{' '}
      für Outdoor-Karte
    </div>
  )
}

export function AppLayout() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)')
    const syncSidebarWithViewport = () => {
      setSidebarOpen(mediaQuery.matches)
    }

    syncSidebarWithViewport()
    mediaQuery.addEventListener('change', syncSidebarWithViewport)

    return () => mediaQuery.removeEventListener('change', syncSidebarWithViewport)
  }, [setSidebarOpen])

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-background">
      {/* Sidebar: nur Desktop-Spalte */}
      <div
        className={[
          'hidden md:block fixed inset-y-0 left-0 z-40',
          'md:relative md:z-auto md:translate-x-0',
          'transition-transform duration-200',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <Sidebar />
      </div>

      {/* Main area: Map + Bottom Panel */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        {/* map-wrap: flex-1 mit min-h-0 damit % Höhen im Kind funktionieren */}
        <div className="flex-1 relative min-h-0 overflow-hidden">
          {/* absolute inset-0: zuverlässigste Methode für MapLibre in Flexbox */}
          <div className="absolute inset-0">
            <TripMap />
          </div>
          <MapTilerBanner />
        </div>
        <BottomPanel />
      </div>

      {/* Mobile Bottom Sheet (Itinerary) */}
      <div className="md:hidden z-30">
        <MobileBottomSheet />
      </div>
      <MobilePlannerSheet />

      {/* Dialogs */}
      <CreateBaseCampDialog />
      <EditBaseCampDialogHost />
    </div>
  )
}


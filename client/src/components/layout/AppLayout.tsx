import { Sidebar } from '@/components/sidebar/Sidebar'
import { TripMap } from '@/components/map/TripMap'
import { BottomPanel } from '@/components/panels/BottomPanel'
import { CreateBaseCampDialog } from '@/components/sidebar/CreateBaseCampDialog'
import { EditBaseCampDialogHost } from '@/components/sidebar/EditBaseCampDialogHost'
import { MobileBottomSheet } from './MobileBottomSheet'
import { MobilePlannerSheet } from './MobilePlannerSheet'
import { useAppStore } from '@/stores/app-store'
import { useUIStore } from '@/stores/ui-store'
import { HAS_MAPTILER_KEY } from '@/lib/constants'
import { Info, CalendarDays, SlidersHorizontal, Bike } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { AccountMenu } from '@/components/auth/AccountMenu'
import { AppToast } from '@/components/ui/AppToast'

function TopPillHeader() {
  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
      <div className="flex items-center gap-2 rounded-full border bg-background/95 backdrop-blur px-3 py-1.5 shadow-sm">
        <Bike className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold tracking-tight">Velo Hub</span>
        <span className="text-muted-foreground/50">·</span>
        <a href="/legal/ueber-uns" className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">
          Über uns
        </a>
        <span className="text-muted-foreground/50">·</span>
        <a href="/legal/impressum" className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">
          Impressum
        </a>
        <span className="text-muted-foreground/50">·</span>
        <AccountMenu />
      </div>
    </div>
  )
}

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
  const tripId = useAppStore((s) => s.activeTripId)
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)
  const mobileSheetOpen = useUIStore((s) => s.mobileSheetOpen)
  const setMobileSheet = useUIStore((s) => s.setMobileSheet)
  const mobilePlannerOpen = useUIStore((s) => s.mobilePlannerOpen)
  const setMobilePlannerOpen = useUIStore((s) => s.setMobilePlannerOpen)
  const [showNoTripHint, setShowNoTripHint] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)')
    const syncSidebarWithViewport = () => {
      setSidebarOpen(mediaQuery.matches)
    }

    syncSidebarWithViewport()
    mediaQuery.addEventListener('change', syncSidebarWithViewport)

    return () => mediaQuery.removeEventListener('change', syncSidebarWithViewport)
  }, [setSidebarOpen])

  useEffect(() => {
    if (!showNoTripHint) return
    const timer = window.setTimeout(() => setShowNoTripHint(false), 1800)
    return () => window.clearTimeout(timer)
  }, [showNoTripHint])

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
          <TopPillHeader />
          {/* absolute inset-0: zuverlässigste Methode für MapLibre in Flexbox */}
          <div className="absolute inset-0">
            <TripMap />
          </div>
          <MapTilerBanner />
        </div>
        <BottomPanel />
      </div>

      {/* Mobile Bottom Sheet (Reiseplan) */}
      <div className="md:hidden z-30">
        <MobileBottomSheet showCollapsedTrigger={false} />
      </div>
      <MobilePlannerSheet />

      {/* Mobile Bottom Actions */}
      {!mobileSheetOpen && !mobilePlannerOpen && (
        <>
          {showNoTripHint && (
            <div className="md:hidden fixed left-1/2 -translate-x-1/2 z-40 bottom-[calc(env(safe-area-inset-bottom)+4.1rem)] pointer-events-none">
              <div className="bg-background/95 backdrop-blur border rounded-full px-2.5 py-1 text-[11px] leading-none text-muted-foreground shadow whitespace-nowrap">
                Bitte zuerst einen Trip im Planungstool auswählen.
              </div>
            </div>
          )}

          <div className="md:hidden fixed left-1/2 -translate-x-1/2 z-30 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)]">
          <div className="bg-background/95 backdrop-blur border rounded-full shadow-lg p-1 flex items-center gap-1">
            <Button
              variant="ghost"
              className="h-9 rounded-full px-3 text-sm"
              onClick={() => {
                setMobilePlannerOpen(true)
                setMobileSheet(false)
              }}
            >
              <SlidersHorizontal className="h-4 w-4 mr-1.5" />
              Planung
            </Button>
            <Button
              variant="ghost"
              className="h-9 rounded-full px-3 text-sm"
              onClick={() => {
                if (!tripId) {
                  setShowNoTripHint(true)
                  return
                }
                setMobileSheet(true)
                setMobilePlannerOpen(false)
              }}
            >
              <CalendarDays className="h-4 w-4 mr-1.5" />
              Reiseplan
            </Button>
          </div>
          </div>
        </>
      )}

      {/* Dialogs */}
      <CreateBaseCampDialog />
      <EditBaseCampDialogHost />
      <AppToast />
    </div>
  )
}


import { create } from 'zustand'

type PanelTab = 'elevation' | 'stats' | 'itinerary' | null
type EditDialogTab = 'details' | 'hotels'
type MobilePlannerTab = 'planner' | 'stats'

interface UIState {
  sidebarOpen: boolean
  bottomPanel: PanelTab
  mobileSheetOpen: boolean
  mobilePlannerOpen: boolean
  mobilePlannerTab: MobilePlannerTab
  createCampAtLocation: { lng: number; lat: number } | null
  createCampDialogOpen: boolean
  editCampDialogBaseCampId: string | null
  editCampDialogTab: EditDialogTab
  editCampDialogAccommodationId: string | null

  toggleSidebar: () => void
  setSidebarOpen: (v: boolean) => void
  setBottomPanel: (p: PanelTab) => void
  setMobileSheet: (v: boolean) => void
  setMobilePlannerOpen: (v: boolean) => void
  setMobilePlannerTab: (tab: MobilePlannerTab) => void
  setCreateCampAtLocation: (loc: UIState['createCampAtLocation']) => void
  openCreateCampDialog: () => void
  closeCreateCampDialog: () => void
  openEditCampDialog: (baseCampId: string, opts?: { tab?: EditDialogTab; accommodationId?: string | null }) => void
  closeEditCampDialog: () => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  bottomPanel: null,
  mobileSheetOpen: false,
  mobilePlannerOpen: false,
  mobilePlannerTab: 'planner',
  createCampAtLocation: null,
  createCampDialogOpen: false,
  editCampDialogBaseCampId: null,
  editCampDialogTab: 'details',
  editCampDialogAccommodationId: null,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  setBottomPanel: (p) => set({ bottomPanel: p }),
  setMobileSheet: (v) => set({ mobileSheetOpen: v }),
  setMobilePlannerOpen: (v) => set({ mobilePlannerOpen: v }),
  setMobilePlannerTab: (tab) => set({ mobilePlannerTab: tab }),
  setCreateCampAtLocation: (loc) => set({ createCampAtLocation: loc }),
  openCreateCampDialog: () => set({ createCampDialogOpen: true }),
  closeCreateCampDialog: () => set({ createCampDialogOpen: false, createCampAtLocation: null }),
  openEditCampDialog: (baseCampId, opts) =>
    set({
      editCampDialogBaseCampId: baseCampId,
      editCampDialogTab: opts?.tab ?? 'details',
      editCampDialogAccommodationId: opts?.accommodationId ?? null,
    }),
  closeEditCampDialog: () =>
    set({
      editCampDialogBaseCampId: null,
      editCampDialogTab: 'details',
      editCampDialogAccommodationId: null,
    }),
}))


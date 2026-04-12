import { create } from 'zustand'

type PanelTab = 'elevation' | 'stats' | null

interface UIState {
  sidebarOpen: boolean
  bottomPanel: PanelTab
  mobileSheetOpen: boolean
  createCampAtLocation: { lng: number; lat: number } | null
  createCampDialogOpen: boolean

  toggleSidebar: () => void
  setSidebarOpen: (v: boolean) => void
  setBottomPanel: (p: PanelTab) => void
  setMobileSheet: (v: boolean) => void
  setCreateCampAtLocation: (loc: UIState['createCampAtLocation']) => void
  openCreateCampDialog: () => void
  closeCreateCampDialog: () => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  bottomPanel: null,
  mobileSheetOpen: false,
  createCampAtLocation: null,
  createCampDialogOpen: false,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  setBottomPanel: (p) => set({ bottomPanel: p }),
  setMobileSheet: (v) => set({ mobileSheetOpen: v }),
  setCreateCampAtLocation: (loc) => set({ createCampAtLocation: loc }),
  openCreateCampDialog: () => set({ createCampDialogOpen: true }),
  closeCreateCampDialog: () => set({ createCampDialogOpen: false, createCampAtLocation: null }),
}))


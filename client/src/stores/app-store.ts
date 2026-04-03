import { create } from 'zustand'

interface AppState {
  activeTripId: string | null
  selectedBaseCampId: string | null
  selectedRouteId: string | null
  selectedTransferId: string | null
  selectedDay: string | null

  setActiveTrip: (id: string | null) => void
  selectBaseCamp: (id: string | null) => void
  selectRoute: (id: string | null) => void
  selectTransfer: (id: string | null) => void
  selectDay: (date: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeTripId: null,
  selectedBaseCampId: null,
  selectedRouteId: null,
  selectedTransferId: null,
  selectedDay: null,

  setActiveTrip: (id) =>
    set({
      activeTripId: id,
      selectedBaseCampId: null,
      selectedRouteId: null,
      selectedTransferId: null,
      selectedDay: null,
    }),

  selectBaseCamp: (id) =>
    set({ selectedBaseCampId: id, selectedRouteId: null, selectedTransferId: null, selectedDay: null }),

  selectRoute: (id) => set({ selectedRouteId: id, selectedTransferId: null }),

  selectTransfer: (id) => set({ selectedTransferId: id, selectedRouteId: null }),

  selectDay: (date) => set({ selectedDay: date }),
}))


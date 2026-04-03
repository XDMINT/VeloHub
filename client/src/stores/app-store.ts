import { create } from 'zustand'

interface AppState {
  activeTripId: string | null
  selectedBaseCampId: string | null
  selectedRouteId: string | null
  selectedDay: string | null // ISO date

  setActiveTrip: (id: string | null) => void
  selectBaseCamp: (id: string | null) => void
  selectRoute: (id: string | null) => void
  selectDay: (date: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeTripId: null,
  selectedBaseCampId: null,
  selectedRouteId: null,
  selectedDay: null,

  setActiveTrip: (id) =>
    set({
      activeTripId: id,
      selectedBaseCampId: null,
      selectedRouteId: null,
      selectedDay: null,
    }),

  selectBaseCamp: (id) =>
    set({ selectedBaseCampId: id, selectedRouteId: null, selectedDay: null }),

  selectRoute: (id) => set({ selectedRouteId: id }),

  selectDay: (date) => set({ selectedDay: date }),
}))


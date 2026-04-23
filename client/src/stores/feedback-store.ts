import { create } from 'zustand'

export type ToastVariant = 'success' | 'error' | 'info'

interface AppToast {
  id: number
  message: string
  variant: ToastVariant
}

interface FeedbackState {
  toast: AppToast | null
  showToast: (message: string, variant?: ToastVariant) => void
  clearToast: () => void
}

export const useFeedbackStore = create<FeedbackState>((set) => ({
  toast: null,

  showToast: (message, variant = 'info') =>
    set({
      toast: {
        id: Date.now(),
        message,
        variant,
      },
    }),

  clearToast: () => set({ toast: null }),
}))


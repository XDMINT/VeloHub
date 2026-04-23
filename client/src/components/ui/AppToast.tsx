import { useEffect } from 'react'
import { useFeedbackStore } from '@/stores/feedback-store'

export function AppToast() {
  const toast = useFeedbackStore((s) => s.toast)
  const clearToast = useFeedbackStore((s) => s.clearToast)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => clearToast(), 2600)
    return () => window.clearTimeout(timer)
  }, [toast, clearToast])

  if (!toast) return null

  const tone =
    toast.variant === 'success'
      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
      : toast.variant === 'error'
        ? 'border-rose-300 bg-rose-50 text-rose-800'
        : 'border-slate-300 bg-slate-50 text-slate-800'

  return (
    <div className="pointer-events-none fixed z-[120] left-1/2 -translate-x-1/2 bottom-[calc(env(safe-area-inset-bottom)+1rem)] md:bottom-5">
      <div className={`pointer-events-auto rounded-lg border px-3 py-2 text-sm shadow ${tone}`} role="status" aria-live="polite">
        {toast.message}
      </div>
    </div>
  )
}


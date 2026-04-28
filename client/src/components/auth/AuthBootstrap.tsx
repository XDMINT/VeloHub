import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ensureAuthSession } from '@/hooks/use-auth'
import { useAuthStore } from '@/stores/auth-store'
import { useAppStore } from '@/stores/app-store'

interface AuthBootstrapProps {
  children: ReactNode
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const queryClient = useQueryClient()
  const bootstrapped = useAuthStore((s) => s.bootstrapped)
  const userId = useAuthStore((s) => s.userId)
  const setActiveTrip = useAppStore((s) => s.setActiveTrip)
  const previousUserIdRef = useRef<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (bootstrapped) return
    ensureAuthSession().catch(() => {
      setError('Session konnte nicht initialisiert werden. Bitte Seite neu laden.')
    })
  }, [bootstrapped])

  useEffect(() => {
    if (!bootstrapped) return
    if (previousUserIdRef.current === null) {
      previousUserIdRef.current = userId
      return
    }

    if (previousUserIdRef.current !== userId) {
      setActiveTrip(null)
      queryClient.removeQueries({ queryKey: ['trips'] })
      previousUserIdRef.current = userId
    }
  }, [bootstrapped, userId, queryClient, setActiveTrip])

  if (error) {
    return (
      <div className="min-h-screen grid place-items-center bg-background text-foreground px-4">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  if (!bootstrapped) {
    return (
      <div className="min-h-screen grid place-items-center bg-background text-foreground">
        <p className="text-sm text-muted-foreground">Session wird vorbereitet…</p>
      </div>
    )
  }

  return <>{children}</>
}


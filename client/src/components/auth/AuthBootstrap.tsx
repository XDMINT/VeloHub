import { useEffect, useState, type ReactNode } from 'react'
import { ensureAuthSession } from '@/hooks/use-auth'
import { useAuthStore } from '@/stores/auth-store'

interface AuthBootstrapProps {
  children: ReactNode
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const bootstrapped = useAuthStore((s) => s.bootstrapped)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (bootstrapped) return
    ensureAuthSession().catch(() => {
      setError('Session konnte nicht initialisiert werden. Bitte Seite neu laden.')
    })
  }, [bootstrapped])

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


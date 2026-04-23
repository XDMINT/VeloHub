import { useState } from 'react'
import { LogIn, LogOut, UserCircle2, UserPlus } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthStore } from '@/stores/auth-store'
import { ensureAuthSession, useLoginAccount, useRegisterAccount } from '@/hooks/use-auth'
import { useAppStore } from '@/stores/app-store'
import { useFeedbackStore } from '@/stores/feedback-store'

type AuthMode = 'register' | 'login'

export function AccountMenu() {
  const queryClient = useQueryClient()
  const isRegistered = useAuthStore((s) => s.isRegistered)
  const userId = useAuthStore((s) => s.userId)
  const clearSession = useAuthStore((s) => s.clearSession)
  const setBootstrapped = useAuthStore((s) => s.setBootstrapped)
  const setActiveTrip = useAppStore((s) => s.setActiveTrip)
  const showToast = useFeedbackStore((s) => s.showToast)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [mode, setMode] = useState<AuthMode>('register')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [dialogFeedback, setDialogFeedback] = useState<string | null>(null)

  const registerMutation = useRegisterAccount()
  const loginMutation = useLoginAccount()

  const resetPlannerForSessionSwitch = () => {
    // Accountwechsel soll keine alten Trip-Daten im UI stehen lassen.
    setActiveTrip(null)
    queryClient.removeQueries({ queryKey: ['trips'] })
  }

  const openDialog = (nextMode: AuthMode) => {
    setMode(nextMode)
    setDialogFeedback(null)
    setPassword('')
    setDialogOpen(true)
  }

  const getErrorMessage = (err: unknown): string => {
    if (typeof err === 'object' && err && 'response' in err) {
      const response = (err as { response?: { data?: { message?: string } } }).response
      const message = response?.data?.message
      if (message) return message
    }
    if (typeof err === 'object' && err && 'message' in err) {
      return String((err as { message?: string }).message)
    }
    return 'Aktion fehlgeschlagen'
  }

  const submit = () => {
    if (!email.trim() || !password.trim()) return
    setDialogFeedback(null)

    const mutation = mode === 'register' ? registerMutation : loginMutation
    mutation.mutate(
      { email: email.trim(), password: password.trim() },
      {
        onSuccess: () => {
          resetPlannerForSessionSwitch()
          setDialogOpen(false)
          setPassword('')
          showToast(mode === 'register' ? 'Konto erfolgreich gesichert.' : 'Erfolgreich eingeloggt.', 'success')
        },
        onError: (err) => {
          setDialogFeedback(getErrorMessage(err))
          showToast(getErrorMessage(err), 'error')
        },
      },
    )
  }

  const handleLogout = async () => {
    clearSession()
    resetPlannerForSessionSwitch()
    setBootstrapped(false)
    try {
      await ensureAuthSession()
      showToast('Erfolgreich ausgeloggt. Neue Gast-Session gestartet.', 'success')
    } catch {
      showToast('Ausgeloggt. Session-Initialisierung fehlgeschlagen, bitte neu laden.', 'error')
    }
  }

  const pending = registerMutation.isPending || loginMutation.isPending
  const submitDisabled =
    !email.trim() || !password.trim() || (mode === 'register' && password.trim().length < 8) || pending

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full" title="Konto">
            <UserCircle2 className="h-5 w-5" />
            <span
              className={[
                'pointer-events-none absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-background',
                isRegistered ? 'bg-emerald-500' : 'bg-slate-400',
              ].join(' ')}
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>{isRegistered ? 'Konto (angemeldet)' : 'Konto (Gast)'}</DropdownMenuLabel>
          <div className="px-2 pb-1 text-xs text-muted-foreground">
            {isRegistered ? `Angemeldet (${userId?.slice(0, 8)}...)` : 'Status: Gast (nicht angemeldet)'}
          </div>
          <DropdownMenuSeparator />

          {!isRegistered && (
            <DropdownMenuItem onSelect={() => openDialog('register')}>
              <UserPlus className="mr-2 h-4 w-4" />
              Registrieren
            </DropdownMenuItem>
          )}

          {!isRegistered && (
            <DropdownMenuItem onSelect={() => openDialog('login')}>
              <LogIn className="mr-2 h-4 w-4" />
              Einloggen
            </DropdownMenuItem>
          )}

          {isRegistered && (
            <DropdownMenuItem onSelect={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Ausloggen (zur Gast-Session)
            </DropdownMenuItem>
          )}

        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{mode === 'register' ? 'Konto registrieren' : 'Einloggen'}</DialogTitle>
            <DialogDescription>
              {mode === 'register'
                ? 'Deine Gastdaten bleiben erhalten und werden mit deinem Konto verknuepft.'
                : 'Melde dich mit deinem bestehenden Konto an.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="account-email">E-Mail</Label>
              <Input
                id="account-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="account-password">Passwort</Label>
              <Input
                id="account-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Mindestens 8 Zeichen' : 'Passwort'}
              />
            </div>

            {dialogFeedback && <p className="text-sm text-destructive">{dialogFeedback}</p>}

            <Button onClick={submit} disabled={submitDisabled} className="w-full">
              {pending ? 'Bitte warten…' : mode === 'register' ? 'Registrieren' : 'Einloggen'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}






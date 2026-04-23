import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthStore } from '@/stores/auth-store'
import { useLoginAccount, useRegisterAccount } from '@/hooks/use-auth'

export function RegisterAccountDialog() {
  const isRegistered = useAuthStore((s) => s.isRegistered)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const registerMutation = useRegisterAccount()
  const loginMutation = useLoginAccount()

  if (isRegistered) {
    return (
      <div className="hidden sm:flex items-center gap-1 text-xs text-emerald-700">
        <ShieldCheck className="h-3.5 w-3.5" />
        Konto gesichert
      </div>
    )
  }

  const submit = () => {
    if (!email.trim() || !password.trim()) return
    setError(null)
    const mutation = mode === 'register' ? registerMutation : loginMutation
    mutation.mutate(
      { email: email.trim(), password: password.trim() },
      {
        onSuccess: () => {
          setOpen(false)
          setPassword('')
        },
        onError: (e: unknown) => {
          const message =
            typeof e === 'object' && e && 'message' in e
              ? String((e as { message?: string }).message)
              : 'Registrierung fehlgeschlagen'
          setError(message)
        },
      }
    )
  }

  const isPending = registerMutation.isPending || loginMutation.isPending
  const passwordTooShortForRegister = mode === 'register' && password.trim().length < 8
  const submitLabel = mode === 'register'
    ? (isPending ? 'Speichere…' : 'Jetzt registrieren')
    : (isPending ? 'Melde an…' : 'Anmelden')

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="h-8">
        Konto sichern
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{mode === 'register' ? 'Konto sichern' : 'Anmelden'}</DialogTitle>
            <DialogDescription>
              {mode === 'register'
                ? 'Du startest ohne Huerden als Gast. Mit E-Mail und Passwort bleibt alles dauerhaft erhalten.'
                : 'Melde dich mit deinem bestehenden Konto an und lade deine Daten.'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={mode === 'register' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('register')}
            >
              Registrieren
            </Button>
            <Button
              type="button"
              variant={mode === 'login' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('login')}
            >
              Login
            </Button>
          </div>

          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="register-email">E-Mail</Label>
              <Input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-password">Passwort</Label>
              <Input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mindestens 8 Zeichen"
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              className="w-full"
              onClick={submit}
              disabled={!email.trim() || !password.trim() || passwordTooShortForRegister || isPending}
            >
              {submitLabel}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}




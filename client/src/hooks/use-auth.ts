import { useMutation } from '@tanstack/react-query'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/stores/auth-store'
import type { LoginRequest, RegisterRequest } from '@/types/auth'

let ensureSessionInFlight: Promise<void> | null = null

export function ensureAuthSession(): Promise<void> {
  if (ensureSessionInFlight) return ensureSessionInFlight

  ensureSessionInFlight = (async () => {
    const state = useAuthStore.getState()
    if (state.token && state.refreshToken) {
      state.syncFromToken()
      state.markBootstrapped()
      return
    }

    if (state.token && !state.refreshToken) {
      state.clearSession()
    }

    const session = await authApi.createGuestSession()
    useAuthStore.getState().applySession(session)
  })().finally(() => {
    ensureSessionInFlight = null
  })

  return ensureSessionInFlight
}

export function useRegisterAccount() {
  return useMutation({
    mutationFn: (payload: RegisterRequest) => authApi.register(payload),
    onSuccess: (session) => {
      useAuthStore.getState().applySession(session)
    },
  })
}

export function useLoginAccount() {
  return useMutation({
    mutationFn: (payload: LoginRequest) => authApi.login(payload),
    onSuccess: (session) => {
      useAuthStore.getState().applySession(session)
    },
  })
}

export function useLogoutAccount() {
  return useMutation({
    mutationFn: async () => {
      const state = useAuthStore.getState()
      const currentRefreshToken = state.refreshToken

      if (currentRefreshToken) {
        try {
          await authApi.logout({ refreshToken: currentRefreshToken })
        } catch {
          // Client side logout must still continue even if backend token revoke fails.
        }
      }

      state.clearSession()
      const guestSession = await authApi.createGuestSession()
      useAuthStore.getState().applySession(guestSession)
      return guestSession
    },
  })
}




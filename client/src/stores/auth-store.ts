import { create } from 'zustand'
import { loadStoredAuthToken, setAuthToken } from '@/lib/auth-token'
import type { AuthSessionResponse } from '@/types/auth'

function readSessionFromToken(token: string | null): Pick<AuthState, 'userId' | 'isRegistered'> {
  if (!token) return { userId: null, isRegistered: false }
  try {
    const payload = token.split('.')[1]
    if (!payload) return { userId: null, isRegistered: false }

    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const json = atob(padded)
    const parsed = JSON.parse(json) as { sub?: string; registered?: boolean }
    return {
      userId: parsed.sub ?? null,
      isRegistered: parsed.registered === true,
    }
  } catch {
    return { userId: null, isRegistered: false }
  }
}

interface AuthState {
  token: string | null
  userId: string | null
  isRegistered: boolean
  bootstrapped: boolean

  applySession: (session: AuthSessionResponse) => void
  syncFromToken: () => void
  markBootstrapped: () => void
  clearSession: () => void
  setBootstrapped: (value: boolean) => void
}

const initialToken = loadStoredAuthToken()

export const useAuthStore = create<AuthState>((set) => ({
  token: initialToken,
  ...readSessionFromToken(initialToken),
  bootstrapped: false,

  applySession: (session) => {
    setAuthToken(session.token)
    set({
      token: session.token,
      userId: session.userId,
      isRegistered: session.isRegistered,
      bootstrapped: true,
    })
  },

  syncFromToken: () => {
    const token = loadStoredAuthToken()
    set({ token, ...readSessionFromToken(token) })
  },

  markBootstrapped: () => set({ bootstrapped: true }),

  clearSession: () => {
    setAuthToken(null)
    set({ token: null, userId: null, isRegistered: false })
  },

  setBootstrapped: (value) => set({ bootstrapped: value }),
}))






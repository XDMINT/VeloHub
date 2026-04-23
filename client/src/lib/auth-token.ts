const STORAGE_KEY = 'velohub.auth.token'

let authToken: string | null = null

export function loadStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  const stored = window.localStorage.getItem(STORAGE_KEY)
  authToken = stored
  return stored
}

export function getAuthToken(): string | null {
  return authToken
}

export function setAuthToken(token: string | null) {
  authToken = token
  if (typeof window === 'undefined') return
  if (!token) {
    window.localStorage.removeItem(STORAGE_KEY)
    return
  }
  window.localStorage.setItem(STORAGE_KEY, token)
}


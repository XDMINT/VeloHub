const ACCESS_TOKEN_STORAGE_KEY = 'velohub.auth.token'
const REFRESH_TOKEN_STORAGE_KEY = 'velohub.auth.refresh-token'

let authToken: string | null = null
let refreshToken: string | null = null

export function loadStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  const stored = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
  authToken = stored
  refreshToken = window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)
  return stored
}

export function getAuthToken(): string | null {
  return authToken
}

export function setAuthToken(token: string | null) {
  authToken = token
  if (typeof window === 'undefined') return
  if (!token) {
    window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY)
    return
  }
  window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token)
}

export function getRefreshToken(): string | null {
  return refreshToken
}

export function setRefreshToken(token: string | null) {
  refreshToken = token
  if (typeof window === 'undefined') return
  if (!token) {
    window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
    return
  }
  window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, token)
}


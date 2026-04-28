import axios from 'axios'
import { getAuthToken, getRefreshToken } from '@/lib/auth-token'
import { useAuthStore } from '@/stores/auth-store'

const apiBaseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
})

const refreshClient = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
})

type RetriableRequestConfig = {
  _retry?: boolean
  headers?: Record<string, string>
  url?: string
}

let refreshInFlight: Promise<string> | null = null

async function refreshAccessToken(): Promise<string> {
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      throw new Error('Keine gueltige Session vorhanden')
    }

    const session = await refreshClient
      .post('/auth/refresh', { refreshToken })
      .then((r) => r.data as { token: string; refreshToken: string; userId: string; isRegistered: boolean })

    useAuthStore.getState().applySession(session)
    return session.token
  })().finally(() => {
    refreshInFlight = null
  })

  return refreshInFlight
}

api.interceptors.request.use((config) => {
  const token = getAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status as number | undefined
    const originalRequest = (error?.config ?? {}) as RetriableRequestConfig
    const url = originalRequest.url ?? ''
    const isNonRetriableAuthCall =
      url.includes('/auth/login') ||
      url.includes('/auth/guest-session') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout')

    if (status !== 401 || originalRequest._retry || isNonRetriableAuthCall) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      const nextAccessToken = await refreshAccessToken()
      originalRequest.headers = {
        ...(originalRequest.headers ?? {}),
        Authorization: `Bearer ${nextAccessToken}`,
      }
      return api(originalRequest)
    } catch (refreshError) {
      useAuthStore.getState().clearSession()
      return Promise.reject(refreshError)
    }
  },
)

export default api


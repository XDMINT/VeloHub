import api from './axios'
import type { AuthSessionResponse, LoginRequest, RegisterRequest } from '@/types/auth'

export const authApi = {
  createGuestSession: () =>
    api.post<AuthSessionResponse>('/auth/guest-session').then((r) => r.data),

  login: (data: LoginRequest) =>
    api.post<AuthSessionResponse>('/auth/login', data).then((r) => r.data),

  register: (data: RegisterRequest) =>
    api.post<AuthSessionResponse>('/auth/register', data).then((r) => r.data),
}



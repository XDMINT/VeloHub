import api from './axios'
import type {
  TripCreateRequest,
  TripResponse,
  TripStatsResponse,
  TripUpdateRequest,
} from '@/types/trip'

export const tripsApi = {
  getAll: () => api.get<TripResponse[]>('/trips').then((r) => r.data),

  getById: (id: string) =>
    api.get<TripResponse>(`/trips/${id}`).then((r) => r.data),

  getStats: (id: string) =>
    api.get<TripStatsResponse>(`/trips/${id}/stats`).then((r) => r.data),

  create: (data: TripCreateRequest) =>
    api.post<TripResponse>('/trips', data).then((r) => r.data),

  update: (id: string, data: TripUpdateRequest) =>
    api.put<TripResponse>(`/trips/${id}`, data).then((r) => r.data),

  delete: (id: string) => api.delete(`/trips/${id}`),
}


import api from './axios'
import type {
  BaseCampCreateRequest,
  BaseCampResponse,
  BaseCampStatsResponse,
  BaseCampUpdateRequest,
} from '@/types/basecamp'

const base = (tripId: string) => `/trips/${tripId}/basecamps`

export const basecampsApi = {
  getAll: (tripId: string) =>
    api.get<BaseCampResponse[]>(base(tripId)).then((r) => r.data),

  getById: (tripId: string, id: string) =>
    api.get<BaseCampResponse>(`${base(tripId)}/${id}`).then((r) => r.data),

  getStats: (tripId: string, id: string) =>
    api
      .get<BaseCampStatsResponse>(`${base(tripId)}/${id}/stats`)
      .then((r) => r.data),

  create: (tripId: string, data: BaseCampCreateRequest) =>
    api.post<BaseCampResponse>(base(tripId), data).then((r) => r.data),

  update: (tripId: string, id: string, data: BaseCampUpdateRequest) =>
    api.put<BaseCampResponse>(`${base(tripId)}/${id}`, data).then((r) => r.data),

  delete: (tripId: string, id: string) =>
    api.delete(`${base(tripId)}/${id}`),

  addRestDay: (tripId: string, baseCampId: string, date: string) =>
    api
      .post<BaseCampResponse>(`${base(tripId)}/${baseCampId}/rest-days`, null, { params: { date } })
      .then((r) => r.data),

  removeRestDay: (tripId: string, baseCampId: string, date: string) =>
    api
      .delete<BaseCampResponse>(`${base(tripId)}/${baseCampId}/rest-days/${date}`)
      .then((r) => r.data),

  reorderRestDays: (
    tripId: string,
    baseCampId: string,
    items: { date: string; orderIndex: number }[]
  ) =>
    api.patch(`${base(tripId)}/${baseCampId}/rest-days/reorder`, items),

  reorderBaseCamps: (
    tripId: string,
    items: { id: string; orderIndex: number }[]
  ) =>
    api.patch(`${base(tripId)}/reorder`, items),
}


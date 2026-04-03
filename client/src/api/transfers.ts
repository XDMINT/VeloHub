import api from './axios'
import type {
  TransferCreateRequest,
  TransferResponse,
  TransferUpdateRequest,
} from '@/types/transfer'

const base = (tripId: string) => `/trips/${tripId}/transfers`

export const transfersApi = {
  getAll: (tripId: string) =>
    api.get<TransferResponse[]>(base(tripId)).then((r) => r.data),

  getById: (tripId: string, id: string) =>
    api.get<TransferResponse>(`${base(tripId)}/${id}`).then((r) => r.data),

  create: (tripId: string, data: TransferCreateRequest) =>
    api.post<TransferResponse>(base(tripId), data).then((r) => r.data),

  recalculate: (tripId: string, id: string) =>
    api
      .post<TransferResponse>(`${base(tripId)}/${id}/recalculate`)
      .then((r) => r.data),

  update: (tripId: string, id: string, data: TransferUpdateRequest) =>
    api
      .put<TransferResponse>(`${base(tripId)}/${id}`, data)
      .then((r) => r.data),

  delete: (tripId: string, id: string) =>
    api.delete(`${base(tripId)}/${id}`),
}


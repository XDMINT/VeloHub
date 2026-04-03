import api from './axios'
import type {
  AccommodationCreateRequest,
  AccommodationResponse,
  AccommodationUpdateRequest,
} from '@/types/accommodation'

const base = (tripId: string, baseCampId: string) =>
  `/trips/${tripId}/basecamps/${baseCampId}/accommodation`

export const accommodationsApi = {
  getAll: (tripId: string, baseCampId: string) =>
    api.get<AccommodationResponse[]>(base(tripId, baseCampId)).then((r) => r.data),

  getById: (tripId: string, baseCampId: string, id: string) =>
    api
      .get<AccommodationResponse>(`${base(tripId, baseCampId)}/${id}`)
      .then((r) => r.data),

  create: (
    tripId: string,
    baseCampId: string,
    data: AccommodationCreateRequest
  ) =>
    api
      .post<AccommodationResponse>(base(tripId, baseCampId), data)
      .then((r) => r.data),

  update: (
    tripId: string,
    baseCampId: string,
    id: string,
    data: AccommodationUpdateRequest
  ) =>
    api
      .put<AccommodationResponse>(`${base(tripId, baseCampId)}/${id}`, data)
      .then((r) => r.data),

  delete: (tripId: string, baseCampId: string, id: string) =>
    api.delete(`${base(tripId, baseCampId)}/${id}`),
}


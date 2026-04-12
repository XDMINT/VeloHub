import api from './axios'
import type {
  CyclingRouteCreateRequest,
  CyclingRouteResponse,
  CyclingRouteUpdateRequest,
  ElevationProfileResponse,
} from '@/types/cycling-route'

const base = (tripId: string, baseCampId: string) =>
  `/trips/${tripId}/basecamps/${baseCampId}/routes`

export const cyclingRoutesApi = {
  getAll: (tripId: string, baseCampId: string) =>
    api.get<CyclingRouteResponse[]>(base(tripId, baseCampId)).then((r) => r.data),

  getById: (tripId: string, baseCampId: string, routeId: string) =>
    api
      .get<CyclingRouteResponse>(`${base(tripId, baseCampId)}/${routeId}`)
      .then((r) => r.data),

  getElevationProfile: (
    tripId: string,
    baseCampId: string,
    routeId: string
  ) =>
    api
      .get<ElevationProfileResponse>(
        `${base(tripId, baseCampId)}/${routeId}/elevation-profile`
      )
      .then((r) => r.data),

  create: (
    tripId: string,
    baseCampId: string,
    data: CyclingRouteCreateRequest
  ) =>
    api
      .post<CyclingRouteResponse>(base(tripId, baseCampId), data)
      .then((r) => r.data),

  importGpx: (
    tripId: string,
    baseCampId: string,
    file: File,
    name?: string,
    scheduledDate?: string
  ) => {
    const form = new FormData()
    form.append('file', file)
    if (name) form.append('name', name)
    if (scheduledDate) form.append('scheduledDate', scheduledDate)
    return api
      .post<CyclingRouteResponse>(`${base(tripId, baseCampId)}/gpx`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  update: (
    tripId: string,
    baseCampId: string,
    routeId: string,
    data: CyclingRouteUpdateRequest
  ) =>
    api
      .put<CyclingRouteResponse>(
        `${base(tripId, baseCampId)}/${routeId}`,
        data
      )
      .then((r) => r.data),

  delete: (tripId: string, baseCampId: string, routeId: string) =>
    api.delete(`${base(tripId, baseCampId)}/${routeId}`),

  reorder: (
    tripId: string,
    baseCampId: string,
    items: { id: string; orderIndex: number }[]
  ) =>
    api.patch(`${base(tripId, baseCampId)}/reorder`, { items }),
}


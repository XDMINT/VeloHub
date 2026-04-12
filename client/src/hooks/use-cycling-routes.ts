import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cyclingRoutesApi } from '@/api/cycling-routes'
import {
  basecampKeys,
  itineraryKeys,
  routeKeys,
  tripKeys,
} from '@/lib/query-keys'
import type { CyclingRouteCreateRequest, CyclingRouteUpdateRequest } from '@/types/cycling-route'

export function useCyclingRoutes(
  tripId: string | null,
  baseCampId: string | null
) {
  return useQuery({
    queryKey: routeKeys.list(tripId!, baseCampId!),
    queryFn: () => cyclingRoutesApi.getAll(tripId!, baseCampId!),
    enabled: !!tripId && !!baseCampId,
  })
}

export function useElevationProfile(
  tripId: string | null,
  baseCampId: string | null,
  routeId: string | null
) {
  return useQuery({
    queryKey: routeKeys.elevation(tripId!, baseCampId!, routeId!),
    queryFn: () =>
      cyclingRoutesApi.getElevationProfile(tripId!, baseCampId!, routeId!),
    enabled: !!tripId && !!baseCampId && !!routeId,
  })
}

function invalidateAll(
  qc: ReturnType<typeof useQueryClient>,
  tripId: string,
  baseCampId: string
) {
  qc.invalidateQueries({ queryKey: routeKeys.list(tripId, baseCampId) })
  qc.invalidateQueries({ queryKey: basecampKeys.stats(tripId, baseCampId) })
  qc.invalidateQueries({ queryKey: tripKeys.stats(tripId) })
  qc.invalidateQueries({ queryKey: itineraryKeys.detail(tripId) })
}

export function useCreateRoute(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CyclingRouteCreateRequest) =>
      cyclingRoutesApi.create(tripId, baseCampId, data),
    onSuccess: () => invalidateAll(qc, tripId, baseCampId),
  })
}

export function useImportGpx(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      file,
      name,
      scheduledDate,
    }: {
      file: File
      name?: string
      scheduledDate?: string
    }) => cyclingRoutesApi.importGpx(tripId, baseCampId, file, name, scheduledDate),
    onSuccess: () => invalidateAll(qc, tripId, baseCampId),
  })
}

export function useUpdateRoute(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      routeId,
      data,
    }: {
      routeId: string
      data: CyclingRouteUpdateRequest
    }) => cyclingRoutesApi.update(tripId, baseCampId, routeId, data),
    onSuccess: () => invalidateAll(qc, tripId, baseCampId),
  })
}

export function useDeleteRoute(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (routeId: string) =>
      cyclingRoutesApi.delete(tripId, baseCampId, routeId),
    onSuccess: () => invalidateAll(qc, tripId, baseCampId),
  })
}

export function useReorderRoutes(tripId: string, baseCampId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (items: { id: string; orderIndex: number }[]) =>
      cyclingRoutesApi.reorder(tripId, baseCampId, items),
    onSuccess: () => invalidateAll(qc, tripId, baseCampId),
  })
}


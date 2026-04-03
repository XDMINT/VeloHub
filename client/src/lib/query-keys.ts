export const tripKeys = {
  all: ['trips'] as const,
  detail: (id: string) => ['trips', id] as const,
  stats: (id: string) => ['trips', id, 'stats'] as const,
}

export const basecampKeys = {
  list: (tripId: string) => ['trips', tripId, 'basecamps'] as const,
  detail: (tripId: string, id: string) => ['trips', tripId, 'basecamps', id] as const,
  stats: (tripId: string, id: string) => ['trips', tripId, 'basecamps', id, 'stats'] as const,
}

export const accommodationKeys = {
  list: (tripId: string, baseCampId: string) =>
    ['trips', tripId, 'basecamps', baseCampId, 'accommodation'] as const,
}

export const routeKeys = {
  list: (tripId: string, baseCampId: string) =>
    ['trips', tripId, 'basecamps', baseCampId, 'routes'] as const,
  detail: (tripId: string, baseCampId: string, routeId: string) =>
    ['trips', tripId, 'basecamps', baseCampId, 'routes', routeId] as const,
  elevation: (tripId: string, baseCampId: string, routeId: string) =>
    ['trips', tripId, 'basecamps', baseCampId, 'routes', routeId, 'elevation'] as const,
}

export const transferKeys = {
  list: (tripId: string) => ['trips', tripId, 'transfers'] as const,
}

export const itineraryKeys = {
  detail: (tripId: string) => ['trips', tripId, 'itinerary'] as const,
}


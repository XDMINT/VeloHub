import { useEffect, useRef, useState } from 'react'
import { searchPlaces } from '@/api/geocoding'
import type { GeocodingResult } from '@/types/geocoding'

export function useGeocoding(query: string, delayMs = 350) {
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!query.trim() || query.length < 2) {
      setResults([])
      setIsLoading(false)
      return
    }

    debounceRef.current = setTimeout(async () => {
      setIsLoading(true)
      const data = await searchPlaces(query)
      setResults(data)
      setIsLoading(false)
    }, delayMs)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, delayMs])

  return { results, isLoading, setResults }
}


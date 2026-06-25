'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ListingListRow } from '@/components/search/ListingListRow'
import type { ListingSearchFilters } from '@/features/listings/search-params'
import {
  readStoredLocation,
  toLocationFilter,
  type StoredLocation,
} from '@/lib/location'
import type { BcListing } from '@/types/database'

type SearchResultsListProps = {
  filters: ListingSearchFilters
}

function buildSearchUrl(filters: ListingSearchFilters, offset: number) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice))
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice))
  if (filters.category) params.set('category', filters.category)
  if (filters.state_code) params.set('state_code', filters.state_code)
  if (filters.city_ibge_code !== undefined) {
    params.set('city_ibge_code', String(filters.city_ibge_code))
  }
  params.set('offset', String(offset))
  return `/api/listings/search?${params.toString()}`
}

function mergeLocationFilters(
  filters: ListingSearchFilters,
  location: StoredLocation
): ListingSearchFilters {
  return {
    ...filters,
    ...toLocationFilter(location),
  }
}

function ResultSkeleton() {
  return (
    <div className="flex gap-3 rounded-xl bg-surface-raised p-2.5 ring-1 ring-surface-border">
      <div className="h-20 w-20 shrink-0 animate-pulse rounded-lg bg-surface" />
      <div className="flex flex-1 flex-col justify-center gap-2">
        <div className="h-3 w-3/4 animate-pulse rounded bg-surface" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-surface" />
      </div>
    </div>
  )
}

export function SearchResultsList({ filters }: SearchResultsListProps) {
  const [location, setLocation] = useState<StoredLocation>(() => readStoredLocation())
  const [items, setItems] = useState<BcListing[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const offsetRef = useRef(0)

  const resolvedFilters = useMemo(
    () => mergeLocationFilters(filters, location),
    [filters, location]
  )

  const filtersKey = JSON.stringify(resolvedFilters)

  useEffect(() => {
    function syncLocation() {
      setLocation(readStoredLocation())
    }

    window.addEventListener('storage', syncLocation)
    window.addEventListener('bc-location-updated', syncLocation)
    return () => {
      window.removeEventListener('storage', syncLocation)
      window.removeEventListener('bc-location-updated', syncLocation)
    }
  }, [])

  const loadPage = useCallback(
    async (offset: number, append: boolean) => {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      setError(null)

      try {
        const response = await fetch(buildSearchUrl(resolvedFilters, offset))
        if (!response.ok) throw new Error('Falha ao buscar anúncios')

        const data = (await response.json()) as {
          items: BcListing[]
          hasMore: boolean
        }

        setItems((current) =>
          append ? [...current, ...data.items] : data.items
        )
        setHasMore(data.hasMore)
        offsetRef.current = offset + data.items.length
      } catch {
        setError('Não foi possível carregar os resultados.')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [resolvedFilters]
  )

  useEffect(() => {
    offsetRef.current = 0
    void loadPage(0, false)
  }, [filtersKey, loadPage])

  useEffect(() => {
    if (!hasMore || loading || loadingMore) return

    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadPage(offsetRef.current, true)
        }
      },
      { rootMargin: '120px' }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loading, loadingMore, loadPage, items.length])

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <ResultSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="py-8 text-center text-sm text-fg-muted">{error}</p>
  }

  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-fg-muted">
        Nenhum anúncio encontrado. Tente outro termo ou ajuste os filtros.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {items.map((listing) => (
        <ListingListRow key={listing.id} listing={listing} />
      ))}
      {loadingMore ? (
        <div className="space-y-2 pt-1">
          <ResultSkeleton />
          <ResultSkeleton />
        </div>
      ) : null}
      {hasMore ? <div ref={sentinelRef} className="h-4" aria-hidden="true" /> : null}
    </div>
  )
}

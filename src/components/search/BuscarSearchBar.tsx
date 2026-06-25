'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useOptionalListingOverlay } from '@/components/listings/ListingOverlayProvider'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import {
  LISTING_CATEGORIES,
  type ListingCategoryId,
} from '@/features/listings/constants'
import type { ListingSearchFilters } from '@/features/listings/search-params'

type BuscarSearchBarProps = {
  initialFilters: ListingSearchFilters
  onSearch: (filters: ListingSearchFilters) => void
}

function buildQueryString(filters: ListingSearchFilters) {
  const params = new URLSearchParams()

  if (filters.q) params.set('q', filters.q)
  if (filters.minPrice !== undefined) {
    params.set('minPrice', String(filters.minPrice))
  }
  if (filters.maxPrice !== undefined) {
    params.set('maxPrice', String(filters.maxPrice))
  }
  if (filters.category) params.set('category', filters.category)

  const query = params.toString()
  return query ? `?${query}` : ''
}

export function BuscarSearchBar({
  initialFilters,
  onSearch,
}: BuscarSearchBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const listingOverlay = useOptionalListingOverlay()

  const [keyword, setKeyword] = useState(initialFilters.q ?? '')
  const [minPrice, setMinPrice] = useState(
    initialFilters.minPrice?.toString() ?? ''
  )
  const [maxPrice, setMaxPrice] = useState(
    initialFilters.maxPrice?.toString() ?? ''
  )
  const [category, setCategory] = useState<ListingCategoryId | undefined>(
    initialFilters.category
  )
  const [filtersOpen, setFiltersOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setKeyword(initialFilters.q ?? '')
    setMinPrice(initialFilters.minPrice?.toString() ?? '')
    setMaxPrice(initialFilters.maxPrice?.toString() ?? '')
    setCategory(initialFilters.category)
  }, [initialFilters])

  const currentFilters = useMemo<ListingSearchFilters>(
    () => ({
      q: keyword.trim() || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      category,
    }),
    [category, keyword, maxPrice, minPrice]
  )

  const hasFilters = useMemo(
    () =>
      Boolean(
        currentFilters.q ||
          currentFilters.minPrice !== undefined ||
          currentFilters.maxPrice !== undefined ||
          currentFilters.category
      ),
    [currentFilters]
  )

  function applySearch(filters: ListingSearchFilters) {
    listingOverlay?.closeListing()

    const nextQuery = buildQueryString(filters)
    const target = `/buscar${nextQuery}`
    const isListingOverlay = !pathname.startsWith('/buscar')
    const currentBuscarPath = `/buscar${
      searchParams.toString() ? `?${searchParams.toString()}` : ''
    }`

    if (isListingOverlay || currentBuscarPath !== target) {
      router.replace(target, { scroll: false })
    }

    if (
      filters.q ||
      filters.category ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined
    ) {
      onSearch(filters)
    }
  }

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault()
    searchInputRef.current?.blur()
    applySearch(currentFilters)
  }

  function clearFilters() {
    setKeyword('')
    setMinPrice('')
    setMaxPrice('')
    setCategory(undefined)
    router.replace('/buscar', { scroll: false })
    onSearch({})
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Buscar anúncios</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Digite para buscar milhões de anúncios..."
            className="h-11 w-full rounded-xl bg-surface-raised pl-10 pr-3 text-sm text-fg ring-1 ring-surface-border placeholder:text-fg-muted focus:outline-none focus:ring-accent"
            enterKeyHint="search"
            autoComplete="off"
          />
        </label>

        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-surface-border transition ${
            filtersOpen || hasFilters
              ? 'bg-accent/15 text-accent ring-accent/40'
              : 'bg-surface-raised text-fg-muted'
          }`}
          aria-expanded={filtersOpen}
          aria-label="Filtros de preço e categoria"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-fg-muted ring-1 ring-surface-border"
            aria-label="Limpar filtros"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}

        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-white"
        >
          Buscar
        </button>
      </form>

      {filtersOpen ? (
        <div className="space-y-3 rounded-2xl bg-surface-raised p-3 ring-1 ring-surface-border">
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-xs text-fg-muted">Preço mín.</span>
              <input
                type="number"
                min={0}
                inputMode="decimal"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="0"
                className="h-10 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-surface-border focus:outline-none focus:ring-accent"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-fg-muted">Preço máx.</span>
              <input
                type="number"
                min={0}
                inputMode="decimal"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="9999"
                className="h-10 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-surface-border focus:outline-none focus:ring-accent"
              />
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-fg-muted">Categoria</p>
            <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setCategory(undefined)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  !category
                    ? 'bg-accent text-white'
                    : 'bg-surface text-fg-muted ring-1 ring-surface-border'
                }`}
              >
                Todas
              </button>
              {LISTING_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    category === item.id
                      ? 'bg-accent text-white'
                      : 'bg-surface text-fg-muted ring-1 ring-surface-border'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { BuscarSearchBar } from '@/components/search/BuscarSearchBar'
import { SearchResultsList } from '@/components/search/SearchResultsList'
import {
  hasActiveFilters,
  type ListingSearchFilters,
} from '@/features/listings/search-params'

type SearchPageClientProps = {
  initialFilters: ListingSearchFilters
}

export function SearchPageClient({ initialFilters }: SearchPageClientProps) {
  const [activeFilters, setActiveFilters] =
    useState<ListingSearchFilters>(initialFilters)

  const showResults = useMemo(
    () => hasActiveFilters(activeFilters),
    [activeFilters]
  )

  useEffect(() => {
    setActiveFilters(initialFilters)
  }, [initialFilters])

  return (
    <div className="space-y-4">
      <BuscarSearchBar
        initialFilters={initialFilters}
        onSearch={(filters) => {
          setActiveFilters(filters)
        }}
      />

      {showResults ? (
        <SearchResultsList filters={activeFilters} />
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-raised ring-1 ring-surface-border">
            <Search className="h-6 w-6 text-fg-muted" />
          </div>
          <p className="max-w-xs text-sm text-fg-muted">
            Digite para buscar milhões de anúncios entre colegas de trabalho.
          </p>
        </div>
      )}
    </div>
  )
}

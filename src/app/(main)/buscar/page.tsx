import { PublicShell } from '@/components/layout/PublicShell'
import { SearchPageClient } from '@/components/search/SearchPageClient'
import { parseListingSearchParams } from '@/features/listings/search-params'

type BuscarPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function BuscarPage({ searchParams }: BuscarPageProps) {
  const params = await searchParams
  const initialFilters = parseListingSearchParams(params)

  return (
    <PublicShell>
      <SearchPageClient initialFilters={initialFilters} />
    </PublicShell>
  )
}

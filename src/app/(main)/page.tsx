import { Suspense } from 'react'
import { PublicShell } from '@/components/layout/PublicShell'
import { HomeCategoryRow } from '@/components/home/HomeCategoryRow'
import { HomeSearchBar } from '@/components/home/HomeSearchBar'
import { PromoCarousel } from '@/components/home/PromoCarousel'
import { AppFooter } from '@/components/home/AppFooter'
import { ListingGrid } from '@/components/listings/ListingGrid'
import { getFeaturedListings } from '@/features/listings/queries'
import { getServerLocationFilter } from '@/lib/location-server'

function SearchFallback() {
  return <div className="h-11 rounded-xl bg-surface-raised ring-1 ring-surface-border" />
}

export default async function HomePage() {
  const locationFilter = await getServerLocationFilter()
  const listings = await getFeaturedListings(8, locationFilter)

  return (
    <PublicShell>
      <div className="space-y-5">
        <HomeCategoryRow />

        <Suspense fallback={<SearchFallback />}>
          <HomeSearchBar />
        </Suspense>

        <PromoCarousel />

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-fg">Destaques</h2>
          <ListingGrid listings={listings} />
        </section>

        <AppFooter />
      </div>
    </PublicShell>
  )
}

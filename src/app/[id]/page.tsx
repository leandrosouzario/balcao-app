import { notFound } from 'next/navigation'
import { PublicShell } from '@/components/layout/PublicShell'
import { ListingDetail } from '@/components/listings/ListingDetail'
import {
  getListingById,
  getViewableListingById,
} from '@/features/listings/queries'
import { parseReturnTo } from '@/features/listings/search-params'
import type { Metadata } from 'next'

type ListingPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  params,
}: ListingPageProps): Promise<Metadata> {
  const { id } = await params
  const listing = await getListingById(id)

  if (!listing) {
    return { title: 'Anúncio não encontrado' }
  }

  return {
    title: listing.title,
    description: listing.description ?? listing.title,
    openGraph: {
      title: listing.title,
      description: listing.description ?? undefined,
      images: listing.images[0] ? [{ url: listing.images[0] }] : undefined,
    },
  }
}

export default async function ListingDetailPage({
  params,
  searchParams,
}: ListingPageProps) {
  const { id } = await params
  const query = await searchParams
  const listing = await getViewableListingById(id)

  if (!listing) {
    notFound()
  }

  const returnTo = parseReturnTo(
    typeof query.returnTo === 'string' ? query.returnTo : undefined
  )

  return (
    <PublicShell>
      <ListingDetail listing={listing} mode="page" returnTo={returnTo} />
    </PublicShell>
  )
}

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ListingForm } from '@/components/listings/ListingForm'
import { PublicShell } from '@/components/layout/PublicShell'
import { requireUser } from '@/lib/auth'
import { getOwnedListing } from '@/features/listings/queries'
import { formatListingLocation } from '@/lib/location'

type EditListingPageProps = {
  params: Promise<{ id: string }>
}

export default async function EditListingPage({ params }: EditListingPageProps) {
  await requireUser()
  const { id } = await params
  const listing = await getOwnedListing(id)

  if (!listing) {
    notFound()
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-lg space-y-5">
        <Link
          href="/meus-anuncios"
          className="inline-flex items-center gap-1.5 text-sm text-fg-muted transition hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Meus anúncios
        </Link>

        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">Editar anúncio</h1>
          <p className="text-sm text-fg-muted">{listing.title}</p>
        </div>

        <ListingForm
          mode="edit"
          listing={listing}
          listingLocation={formatListingLocation(
            listing.city_name,
            listing.state_code
          )}
        />
      </div>
    </PublicShell>
  )
}

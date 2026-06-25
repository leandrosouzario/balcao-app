import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ListingForm } from '@/components/listings/ListingForm'
import { ListingLocationGate } from '@/components/listings/ListingLocationGate'
import { PublicShell } from '@/components/layout/PublicShell'
import { getOwnProfile } from '@/features/profile/queries'
import {
  canPublishListing,
  getListingPublishBlockReason,
} from '@/lib/profile'
import { formatListingLocation } from '@/lib/location'
import { requireUser } from '@/lib/auth'

export default async function AnunciarPage() {
  await requireUser()
  const profile = await getOwnProfile()
  const canPublish = canPublishListing(profile)
  const blockReason = getListingPublishBlockReason(profile)

  const listingLocation =
    profile?.city_name && profile?.state_code
      ? formatListingLocation(profile.city_name, profile.state_code)
      : null

  return (
    <PublicShell>
      <div className="mx-auto max-w-lg space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-fg-muted transition hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar ao feed
        </Link>

        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">Novo anúncio</h1>
          <p className="text-sm text-fg-muted">
            Publique na Comunidade Aberta. Fotos vão para o Storage Supabase.
          </p>
        </div>

        {canPublish ? (
          <ListingForm mode="create" listingLocation={listingLocation} />
        ) : blockReason ? (
          <ListingLocationGate reason={blockReason} />
        ) : (
          <ListingLocationGate reason="incomplete_location" />
        )}
      </div>
    </PublicShell>
  )
}

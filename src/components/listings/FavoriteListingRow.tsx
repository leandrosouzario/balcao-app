'use client'

import Link from 'next/link'
import { ListingImage } from '@/components/listings/ListingImage'
import { FavoriteButton } from '@/components/listings/FavoriteButton'
import { ListingLocationLine } from '@/components/listings/ListingLocationLine'
import { formatPrice } from '@/lib/format'
import type { FavoriteListing, ListingStatus } from '@/types/database'

const STATUS_LABELS: Record<Exclude<ListingStatus, 'active'>, string> = {
  paused: 'Indisponível',
  sold: 'Vendido',
}

const STATUS_STYLES: Record<Exclude<ListingStatus, 'active'>, string> = {
  paused: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  sold: 'bg-fg-subtle/15 text-fg-muted ring-fg-subtle/30',
}

type FavoriteListingRowProps = {
  listing: FavoriteListing
}

export function FavoriteListingRow({ listing }: FavoriteListingRowProps) {
  const cover = listing.images[0] ?? null
  const isActive = listing.status === 'active'

  const content = (
    <>
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
        <ListingImage
          src={cover}
          alt={listing.title}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-fg">
            {listing.title}
          </p>
          {!isActive ? (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${STATUS_STYLES[listing.status as Exclude<ListingStatus, 'active'>]}`}
            >
              {STATUS_LABELS[listing.status as Exclude<ListingStatus, 'active'>]}
            </span>
          ) : null}
        </div>
        <p className="text-base font-semibold text-fg">
          {formatPrice(listing.price)}
        </p>
        <ListingLocationLine
          listing={listing}
          className="flex items-center gap-1 text-xs text-fg-muted"
          iconClassName="h-3 w-3 shrink-0"
        />
      </div>
    </>
  )

  return (
    <article className="relative flex gap-3 rounded-xl bg-surface-raised p-2.5 ring-1 ring-surface-border">
      <Link
        href={`/${listing.id}?returnTo=/favoritos`}
        className="flex min-w-0 flex-1 gap-3 active:opacity-90"
      >
        {content}
      </Link>
      <div className="flex shrink-0 items-start pt-0.5">
        <FavoriteButton
          listingId={listing.id}
          ownerId={listing.user_id}
          size="md"
          className="bg-surface text-fg-muted ring-1 ring-surface-border hover:bg-surface-raised"
        />
      </div>
    </article>
  )
}

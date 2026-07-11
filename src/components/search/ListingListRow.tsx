'use client'

import { ListingImage } from '@/components/listings/ListingImage'
import { ListingOpenLink } from '@/components/listings/ListingOpenLink'
import { FavoriteButton } from '@/components/listings/FavoriteButton'
import { ListingLocationLine } from '@/components/listings/ListingLocationLine'
import { formatPrice } from '@/lib/format'
import type { BcListing } from '@/types/database'

type ListingListRowProps = {
  listing: BcListing
}

export function ListingListRow({ listing }: ListingListRowProps) {
  const cover = listing.images[0] ?? null

  return (
    <div className="relative">
      <ListingOpenLink
        listing={listing}
        className="flex w-full gap-3 rounded-xl bg-surface-raised p-2.5 pr-12 text-left ring-1 ring-surface-border active:opacity-90 touch-manipulation [-webkit-tap-highlight-color:transparent]"
      >
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
          <ListingImage
            src={cover}
            alt={listing.title}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-fg">
            {listing.title}
          </p>
          <p className="text-base font-semibold text-fg">
            {formatPrice(listing.price)}
          </p>
          <ListingLocationLine
            listing={listing}
            className="flex items-center gap-1 text-xs text-fg-muted"
            iconClassName="h-3 w-3 shrink-0"
          />
        </div>
      </ListingOpenLink>
      <div className="absolute right-2 top-1/2 z-10 -translate-y-1/2">
        <FavoriteButton listingId={listing.id} ownerId={listing.user_id} />
      </div>
    </div>
  )
}

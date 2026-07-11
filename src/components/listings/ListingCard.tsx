'use client'

import { ListingImage } from '@/components/listings/ListingImage'
import { ListingOpenLink } from '@/components/listings/ListingOpenLink'
import { FavoriteButton } from '@/components/listings/FavoriteButton'
import { ListingLocationLine } from '@/components/listings/ListingLocationLine'
import { formatPrice } from '@/lib/format'
import { LISTING_CATEGORIES } from '@/features/listings/constants'
import type { BcListing } from '@/types/database'

type ListingCardProps = {
  listing: BcListing
}

function getCategoryLabel(category: string | null) {
  if (!category) return null
  return LISTING_CATEGORIES.find((item) => item.id === category)?.label ?? null
}

export function ListingCard({ listing }: ListingCardProps) {
  const cover = listing.images[0] ?? null
  const categoryLabel = getCategoryLabel(listing.category)

  return (
    <div className="relative flex flex-col overflow-hidden rounded-2xl bg-surface-raised ring-1 ring-surface-border">
      <ListingOpenLink
        listing={listing}
        className="flex flex-col active:opacity-90 touch-manipulation [-webkit-tap-highlight-color:transparent]"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-raised">
          <ListingImage
            src={cover}
            alt={listing.title}
            className="h-full w-full object-cover"
          />
          {categoryLabel ? (
            <span className="absolute left-2 top-2 rounded-full bg-overlay/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {categoryLabel}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-3.5">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-fg">
            {listing.title}
          </p>
          <p className="text-lg font-semibold tracking-tight text-fg">
            {formatPrice(listing.price)}
          </p>
          <ListingLocationLine listing={listing} />
        </div>
      </ListingOpenLink>

      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/3]">
        <div className="pointer-events-auto absolute right-2 top-2 z-10">
          <FavoriteButton listingId={listing.id} ownerId={listing.user_id} />
        </div>
      </div>
    </div>
  )
}

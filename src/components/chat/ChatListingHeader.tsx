import Link from 'next/link'
import { ListingImage } from '@/components/listings/ListingImage'
import { formatPrice } from '@/lib/format'
import type { BcListing } from '@/types/database'

type ChatListingHeaderProps = {
  listing: Pick<BcListing, 'id' | 'title' | 'price' | 'images' | 'status'>
}

const STATUS_LABEL: Record<Exclude<BcListing['status'], 'active'>, string> = {
  paused: 'Indisponível',
  sold: 'Vendido',
}

export function ChatListingHeader({ listing }: ChatListingHeaderProps) {
  const cover = listing.images[0] ?? null

  return (
    <Link
      href={`/${listing.id}?returnTo=/chat`}
      className="flex items-center gap-3 rounded-xl bg-surface-raised p-3 ring-1 ring-surface-border transition active:opacity-90"
    >
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
        <ListingImage
          src={cover}
          alt={listing.title}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-fg">{listing.title}</p>
        <p className="text-base font-semibold text-fg">
          {formatPrice(listing.price)}
        </p>
        {listing.status !== 'active' ? (
          <p className="text-xs text-fg-muted">
            {STATUS_LABEL[listing.status]}
          </p>
        ) : null}
      </div>
    </Link>
  )
}

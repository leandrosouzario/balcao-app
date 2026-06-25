import { MapPin } from 'lucide-react'
import { formatListingLocation } from '@/lib/location'
import type { BcListing } from '@/types/database'

type ListingLocationLineProps = {
  listing: BcListing
  className?: string
  iconClassName?: string
}

export function ListingLocationLine({
  listing,
  className = 'flex items-center gap-1.5 text-xs text-fg-muted',
  iconClassName = 'h-3.5 w-3.5 shrink-0',
}: ListingLocationLineProps) {
  const primary = formatListingLocation(listing.city_name, listing.state_code)

  return (
    <p className={className}>
      <MapPin className={iconClassName} aria-hidden="true" />
      <span className="truncate">
        {primary}
        {listing.workplace_location ? ` · ${listing.workplace_location}` : ''}
      </span>
    </p>
  )
}

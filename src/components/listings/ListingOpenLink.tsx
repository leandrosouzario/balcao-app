'use client'

import { useCallback } from 'react'
import { useListingOverlay } from '@/components/listings/ListingOverlayProvider'
import type { BcListing } from '@/types/database'

type ListingOpenLinkProps = {
  listing: BcListing
  className: string
  children: React.ReactNode
}

export function ListingOpenLink({
  listing,
  className,
  children,
}: ListingOpenLinkProps) {
  const { openListing } = useListingOverlay()

  const handleOpen = useCallback(() => {
    openListing(listing)
  }, [listing, openListing])

  return (
    <button
      type="button"
      className={className}
      aria-label={`Ver anúncio: ${listing.title}`}
      onClick={handleOpen}
    >
      {children}
    </button>
  )
}

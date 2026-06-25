'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { usePathname } from 'next/navigation'
import { ListingDetailModal } from '@/components/listings/ListingDetailModal'
import type { BcListing } from '@/types/database'

type ListingOverlayContextValue = {
  openListing: (listing: BcListing) => void
  closeListing: () => void
}

const ListingOverlayContext = createContext<ListingOverlayContextValue | null>(
  null
)

export function ListingOverlayProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [listing, setListing] = useState<BcListing | null>(null)

  const openListing = useCallback((nextListing: BcListing) => {
    setListing(nextListing)
    window.requestAnimationFrame(() => {
      const nextUrl = `/${nextListing.id}`
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({ listingOverlay: true }, '', nextUrl)
      }
    })
  }, [])

  const closeListing = useCallback(() => {
    setListing(null)
    if (window.history.state?.listingOverlay) {
      window.history.back()
    }
  }, [])

  useEffect(() => {
    function onPopState() {
      setListing(null)
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (!listing) return

    const staysOnOverlayHost =
      pathname === '/' ||
      pathname === '/buscar' ||
      pathname === `/${listing.id}`

    if (!staysOnOverlayHost) {
      setListing(null)
    }
  }, [pathname, listing])

  const value = useMemo(
    () => ({ openListing, closeListing }),
    [closeListing, openListing]
  )

  return (
    <ListingOverlayContext.Provider value={value}>
      {children}
      {listing ? (
        <ListingDetailModal listing={listing} onClose={closeListing} />
      ) : null}
    </ListingOverlayContext.Provider>
  )
}

export function useListingOverlay() {
  const context = useContext(ListingOverlayContext)
  if (!context) {
    throw new Error(
      'useListingOverlay must be used within ListingOverlayProvider'
    )
  }
  return context
}

export function useOptionalListingOverlay() {
  return useContext(ListingOverlayContext)
}

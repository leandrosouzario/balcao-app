'use client'

import { useCallback, useEffect, useState } from 'react'
import { ListingDetail } from '@/components/listings/ListingDetail'
import type { BcListing } from '@/types/database'

type ListingDetailModalProps = {
  listing: BcListing
  onClose: () => void
}

export function ListingDetailModal({ listing, onClose }: ListingDetailModalProps) {
  const [visible, setVisible] = useState(false)

  const close = useCallback(() => {
    setVisible(false)
    window.setTimeout(() => onClose(), 250)
  }, [onClose])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [close])

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        className={`absolute inset-0 bg-overlay/50 transition-opacity duration-300 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        aria-label="Fechar anúncio"
        onClick={close}
      />

      <div
        className={`fixed inset-y-0 right-0 flex w-full max-w-lg flex-col bg-surface pt-[env(safe-area-inset-top)] shadow-2xl ring-1 ring-surface-border transition-transform duration-300 ease-out ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={listing.title}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
          <ListingDetail listing={listing} mode="modal" onBack={close} />
        </div>
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Loader2, Pencil } from 'lucide-react'
import { updateListingStatus } from '@/features/listings/actions'
import { ListingImage } from '@/components/listings/ListingImage'
import { formatPrice } from '@/lib/format'
import type { BcListing, ListingStatus } from '@/types/database'

const STATUS_LABELS: Record<ListingStatus, string> = {
  active: 'Ativo',
  paused: 'Pausado',
  sold: 'Vendido',
}

const STATUS_STYLES: Record<ListingStatus, string> = {
  active: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  paused: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  sold: 'bg-fg-subtle/15 text-fg-muted ring-fg-subtle/30',
}

type MyListingRowProps = {
  listing: BcListing
}

export function MyListingRow({ listing }: MyListingRowProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function changeStatus(status: ListingStatus) {
    startTransition(async () => {
      const result = await updateListingStatus(listing.id, status)
      if (!result.error) {
        router.refresh()
      }
    })
  }

  return (
    <article className="flex gap-3 rounded-2xl bg-surface-raised p-3 ring-1 ring-surface-border">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl">
        <ListingImage
          src={listing.images[0]}
          alt={listing.title}
          className="h-full w-full"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-medium text-fg">
              {listing.title}
            </h2>
            <p className="text-base font-semibold text-fg">
              {formatPrice(listing.price)}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${STATUS_STYLES[listing.status]}`}
          >
            {STATUS_LABELS[listing.status]}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/anunciar/${listing.id}/edit`}
            className="inline-flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1.5 text-xs text-fg-muted ring-1 ring-surface-border"
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar
          </Link>

          {listing.status === 'active' ? (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => changeStatus('paused')}
                className="rounded-lg bg-surface px-2.5 py-1.5 text-xs text-fg-muted ring-1 ring-surface-border disabled:opacity-60"
              >
                Pausar
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => changeStatus('sold')}
                className="rounded-lg bg-surface px-2.5 py-1.5 text-xs text-fg-muted ring-1 ring-surface-border disabled:opacity-60"
              >
                Vendido
              </button>
            </>
          ) : null}

          {listing.status !== 'active' ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => changeStatus('active')}
              className="inline-flex items-center gap-1 rounded-lg bg-accent/15 px-2.5 py-1.5 text-xs text-accent ring-1 ring-accent/30 disabled:opacity-60"
            >
              {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
              Reativar
            </button>
          ) : null}

          {listing.status === 'active' ? (
            <Link
              href={`/${listing.id}`}
              className="rounded-lg px-2.5 py-1.5 text-xs text-fg-muted underline-offset-2 hover:text-fg-muted hover:underline"
            >
              Ver público
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}

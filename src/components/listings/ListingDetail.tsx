import { MessageCircle } from 'lucide-react'
import { ImageCarousel } from '@/components/listings/ImageCarousel'
import { ListingBackButton } from '@/components/listings/ListingBackButton'
import { FavoriteButton } from '@/components/listings/FavoriteButton'
import { ListingLocationLine } from '@/components/listings/ListingLocationLine'
import { LISTING_CATEGORIES } from '@/features/listings/constants'
import { formatDate, formatPrice } from '@/lib/format'
import type { BcListing, ListingStatus } from '@/types/database'

const STATUS_LABELS: Record<Exclude<ListingStatus, 'active'>, string> = {
  paused: 'Indisponível',
  sold: 'Vendido',
}

type ListingDetailProps = {
  listing: BcListing
  mode: 'modal' | 'page'
  returnTo?: string | null
  onBack?: () => void
}

function getCategoryLabel(category: string | null) {
  if (!category) return null
  return LISTING_CATEGORIES.find((item) => item.id === category)?.label ?? null
}

export function ListingDetail({ listing, mode, returnTo, onBack }: ListingDetailProps) {
  const categoryLabel = getCategoryLabel(listing.category)

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div className="flex items-center justify-between gap-3">
        <ListingBackButton mode={mode} returnTo={returnTo} onBack={onBack} />
        <FavoriteButton
          listingId={listing.id}
          ownerId={listing.user_id}
          size="md"
          className="bg-surface-raised text-fg-muted ring-1 ring-surface-border hover:bg-surface"
        />
      </div>

      <ImageCarousel images={listing.images} alt={listing.title} />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {categoryLabel ? (
            <span className="rounded-full bg-surface-raised px-2.5 py-1 text-xs font-medium text-fg-muted ring-1 ring-surface-border">
              {categoryLabel}
            </span>
          ) : null}
          {listing.status !== 'active' ? (
            <span className="rounded-full bg-fg-subtle/15 px-2.5 py-1 text-xs font-medium text-fg-muted ring-1 ring-fg-subtle/30">
              {STATUS_LABELS[listing.status]}
            </span>
          ) : null}
          <span className="text-xs text-fg-muted">
            Publicado em {formatDate(listing.created_at)}
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-fg">
          {listing.title}
        </h1>

        <p className="text-3xl font-bold tracking-tight text-fg">
          {formatPrice(listing.price)}
        </p>

        <ListingLocationLine
          listing={listing}
          className="flex items-center gap-2 text-sm text-fg-muted"
          iconClassName="h-4 w-4 shrink-0"
        />
      </div>

      {listing.description ? (
        <section className="space-y-2 rounded-2xl bg-surface-raised p-4 ring-1 ring-surface-border">
          <h2 className="text-sm font-medium text-fg-muted">Descrição</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">
            {listing.description}
          </p>
        </section>
      ) : null}

      <button
        type="button"
        disabled
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent/20 px-4 py-3.5 text-sm font-medium text-accent ring-1 ring-accent/30"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        Tenho Interesse (Chat em breve)
      </button>
    </div>
  )
}

import { PackageOpen } from 'lucide-react'
import { ListingCard } from '@/components/listings/ListingCard'
import { EmptyState } from '@/components/ui/EmptyState'
import type { BcListing } from '@/types/database'

type ListingGridProps = {
  listings: BcListing[]
  hasFilters?: boolean
}

export function ListingGrid({ listings, hasFilters = false }: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <EmptyState
        icon={PackageOpen}
        title={hasFilters ? 'Nenhum anúncio encontrado' : 'Nenhum anúncio ainda'}
        description={
          hasFilters
            ? 'Tente ajustar os filtros ou buscar por outro termo.'
            : 'Quando alguém publicar, os anúncios aparecerão aqui.'
        }
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  )
}

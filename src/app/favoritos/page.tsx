import Link from 'next/link'
import { Heart, Search } from 'lucide-react'
import { FavoriteListingRow } from '@/components/listings/FavoriteListingRow'
import { EmptyState } from '@/components/ui/EmptyState'
import { PublicShell } from '@/components/layout/PublicShell'
import { requireUser } from '@/lib/auth'
import { getFavoriteListings } from '@/features/favorites/queries'

export default async function FavoritosPage() {
  const { user } = await requireUser()
  const listings = await getFavoriteListings()

  return (
    <PublicShell>
      <div className="mx-auto max-w-lg space-y-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Favoritos</h1>
          <p className="text-sm text-fg-muted">{user.email}</p>
        </div>

        {listings.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Nenhum favorito ainda"
            description="Explore o feed ou use a busca e toque no coração para guardar o que interessar."
          >
            <div className="flex flex-wrap justify-center gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-medium text-white"
              >
                Ir para o início
              </Link>
              <Link
                href="/buscar"
                className="inline-flex items-center gap-1.5 rounded-xl bg-surface-raised px-3 py-2 text-xs font-medium text-fg ring-1 ring-surface-border"
              >
                <Search className="h-3.5 w-3.5" />
                Buscar anúncios
              </Link>
            </div>
          </EmptyState>
        ) : (
          <div className="space-y-2">
            {listings.map((listing) => (
              <FavoriteListingRow key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  )
}

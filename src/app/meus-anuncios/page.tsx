import Link from 'next/link'
import { PlusCircle } from 'lucide-react'
import { MyListingRow } from '@/components/listings/MyListingRow'
import { EmptyState } from '@/components/ui/EmptyState'
import { PublicShell } from '@/components/layout/PublicShell'
import { requireUser } from '@/lib/auth'
import { getMyListings } from '@/features/listings/queries'

export default async function MeusAnunciosPage() {
  const { user } = await requireUser()
  const listings = await getMyListings()

  return (
    <PublicShell>
      <div className="mx-auto max-w-lg space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Meus anúncios</h1>
            <p className="text-sm text-fg-muted">{user.email}</p>
          </div>
          <Link
            href="/anunciar"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-medium text-white"
          >
            <PlusCircle className="h-4 w-4" />
            Novo
          </Link>
        </div>

        {listings.length === 0 ? (
          <EmptyState
            icon={PlusCircle}
            title="Você ainda não publicou"
            description="Crie seu primeiro anúncio e compartilhe com seus colegas."
          />
        ) : (
          <div className="space-y-3">
            {listings.map((listing) => (
              <MyListingRow key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  )
}

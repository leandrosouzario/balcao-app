'use client'

import { usePathname } from 'next/navigation'
import { Heart } from 'lucide-react'
import { buildLoginRedirectUrl } from '@/lib/auth-redirect'
import { useOptionalFavorites } from '@/components/favorites/FavoritesProvider'

type FavoriteButtonProps = {
  listingId: string
  ownerId: string
  size?: 'sm' | 'md'
  className?: string
}

export function FavoriteButton({
  listingId,
  ownerId,
  size = 'sm',
  className = '',
}: FavoriteButtonProps) {
  const pathname = usePathname()
  const favorites = useOptionalFavorites()

  if (favorites?.userId === ownerId) {
    return null
  }

  const favorited = favorites?.isFavorited(listingId) ?? false
  const iconSize = size === 'md' ? 'h-5 w-5' : 'h-4 w-4'
  const buttonSize = size === 'md' ? 'h-9 w-9' : 'h-8 w-8'

  async function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()

    if (!favorites?.userId) {
      const loginUrl = buildLoginRedirectUrl(pathname)
      window.location.href = loginUrl
      return
    }

    await favorites.toggle(listingId)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={favorited ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
      aria-pressed={favorited}
      className={`inline-flex ${buttonSize} shrink-0 items-center justify-center rounded-full bg-black/55 text-white shadow-sm ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-black/70 ${className}`}
    >
      <Heart
        className={`${iconSize} ${favorited ? 'fill-accent text-accent' : ''}`}
        strokeWidth={favorited ? 0 : 2}
      />
    </button>
  )
}

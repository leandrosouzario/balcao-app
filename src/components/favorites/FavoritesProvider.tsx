'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { createClient } from '@/lib/supabase/client'
import { toggleFavorite } from '@/features/favorites/actions'

type FavoritesContextValue = {
  userId: string | null
  favoriteIds: Set<string>
  isLoading: boolean
  isFavorited: (listingId: string) => boolean
  setFavorited: (listingId: string, favorited: boolean) => void
  toggle: (listingId: string) => Promise<{ error?: string; favorited?: boolean }>
  refresh: () => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setUserId(null)
      setFavoriteIds(new Set())
      setIsLoading(false)
      return
    }

    setUserId(user.id)

    const { data, error } = await supabase
      .from('bc_listing_favorites')
      .select('listing_id')
      .eq('user_id', user.id)

    if (error) {
      console.error('[FavoritesProvider]', error.message)
      setFavoriteIds(new Set())
    } else {
      setFavoriteIds(new Set((data ?? []).map((row) => row.listing_id)))
    }

    setIsLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const isFavorited = useCallback(
    (listingId: string) => favoriteIds.has(listingId),
    [favoriteIds]
  )

  const setFavorited = useCallback((listingId: string, favorited: boolean) => {
    setFavoriteIds((current) => {
      const next = new Set(current)
      if (favorited) {
        next.add(listingId)
      } else {
        next.delete(listingId)
      }
      return next
    })
  }, [])

  const toggle = useCallback(
    async (listingId: string) => {
      const wasFavorited = favoriteIds.has(listingId)
      setFavorited(listingId, !wasFavorited)

      const result = await toggleFavorite(listingId)

      if (result.error) {
        setFavorited(listingId, wasFavorited)
      } else if (result.favorited !== undefined) {
        setFavorited(listingId, result.favorited)
      }

      return result
    },
    [favoriteIds, setFavorited]
  )

  const value = useMemo(
    () => ({
      userId,
      favoriteIds,
      isLoading,
      isFavorited,
      setFavorited,
      toggle,
      refresh,
    }),
    [userId, favoriteIds, isLoading, isFavorited, setFavorited, toggle, refresh]
  )

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider')
  }
  return context
}

export function useOptionalFavorites() {
  return useContext(FavoritesContext)
}

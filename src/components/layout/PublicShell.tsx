import { Suspense } from 'react'
import { HomeTopBar } from '@/components/layout/HomeTopBar'
import { BottomNav } from '@/components/layout/BottomNav'
import { ListingFormGuardProvider } from '@/components/layout/ListingFormGuardContext'
import { ListingOverlayProvider } from '@/components/listings/ListingOverlayProvider'
import { FavoritesProvider } from '@/components/favorites/FavoritesProvider'
import { ChatProvider } from '@/components/chat/ChatProvider'

type PublicShellProps = {
  children: React.ReactNode
  showBottomNav?: boolean
  showTopBar?: boolean
}

export function PublicShell({
  children,
  showBottomNav = true,
  showTopBar = true,
}: PublicShellProps) {
  return (
    <ListingFormGuardProvider>
      <FavoritesProvider>
        <ChatProvider>
        <ListingOverlayProvider>
        <div className="min-h-dvh bg-surface">
        {showTopBar ? (
          <Suspense fallback={<div className="h-[57px] border-b border-surface-border" />}>
            <HomeTopBar />
          </Suspense>
        ) : null}
        <div
          className={`mx-auto max-w-6xl px-4 ${
            showTopBar ? 'pt-4' : 'pt-2'
          } ${
            showBottomNav
              ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))]'
              : 'pb-[calc(1.5rem+env(safe-area-inset-bottom))]'
          }`}
        >
          {children}
        </div>
        {showBottomNav ? <BottomNav /> : null}
        </div>
        </ListingOverlayProvider>
        </ChatProvider>
      </FavoritesProvider>
    </ListingFormGuardProvider>
  )
}

'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { buildLoginRedirectUrl } from '@/lib/auth-redirect'
import { startConversation } from '@/features/chat/actions'
import type { ListingStatus } from '@/types/database'

type StartChatButtonProps = {
  listingId: string
  ownerId: string
  listingStatus: ListingStatus
}

export function StartChatButton({
  listingId,
  ownerId,
  listingStatus,
}: StartChatButtonProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [checkingAuth, setCheckingAuth] = useState(false)

  if (listingStatus !== 'active') {
    return null
  }

  async function handleClick() {
    setCheckingAuth(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    setCheckingAuth(false)

    if (!user) {
      window.location.href = buildLoginRedirectUrl(`/${listingId}`)
      return
    }

    if (user.id === ownerId) {
      return
    }

    startTransition(async () => {
      const result = await startConversation(listingId)
      if (result.error) {
        window.alert(result.error)
        return
      }
      if (result.conversationId) {
        router.push(`/chat/${result.conversationId}`)
      }
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending || checkingAuth}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3.5 text-sm font-medium text-white transition hover:bg-accent-muted disabled:opacity-70"
    >
      {pending || checkingAuth ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
      )}
      Conversar no Chat
    </button>
  )
}

import { notFound } from 'next/navigation'
import { PublicShell } from '@/components/layout/PublicShell'
import { ChatThreadClient } from '@/components/chat/ChatThreadClient'
import { resolveProfileDisplayName } from '@/features/chat/display-name'
import { requireUser } from '@/lib/auth'
import {
  getConversationMessages,
  getConversationWithListing,
} from '@/features/chat/queries'

type ChatThreadPageProps = {
  params: Promise<{ id: string }>
}

export default async function ChatThreadPage({ params }: ChatThreadPageProps) {
  const { id } = await params
  const { user } = await requireUser()

  const data = await getConversationWithListing(id)
  if (!data) {
    notFound()
  }

  const { conversation, listing, otherParticipant } = data

  if (conversation.buyer_id !== user.id && conversation.seller_id !== user.id) {
    notFound()
  }

  const messages = await getConversationMessages(id)

  return (
    <PublicShell showTopBar={false}>
      <div className="mx-auto max-w-lg">
        <ChatThreadClient
          conversationId={conversation.id}
          listing={{
            id: listing.id,
            title: listing.title,
            price: listing.price,
            images: listing.images,
            status: listing.status,
          }}
          initialMessages={messages}
          currentUserId={user.id}
          otherParticipant={{
            displayName: resolveProfileDisplayName(otherParticipant),
            avatarUrl: otherParticipant.avatar_url,
            memberSince: otherParticipant.created_at,
          }}
        />
      </div>
    </PublicShell>
  )
}

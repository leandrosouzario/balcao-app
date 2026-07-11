'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { markConversationAsRead } from '@/features/chat/actions'
import { ChatComposer } from '@/components/chat/ChatComposer'
import { ChatListingHeader } from '@/components/chat/ChatListingHeader'
import { ChatMessageBubble } from '@/components/chat/ChatMessageBubble'
import { ChatParticipantHeader } from '@/components/chat/ChatParticipantHeader'
import {
  dispatchChatUpdated,
  useOptionalChat,
} from '@/components/chat/ChatProvider'
import type { BcListing, BcMessage } from '@/types/database'

type ChatThreadClientProps = {
  conversationId: string
  listing: Pick<BcListing, 'id' | 'title' | 'price' | 'images' | 'status'>
  initialMessages: BcMessage[]
  currentUserId: string
  otherParticipant: {
    displayName: string
    avatarUrl: string | null
    memberSince: string
  }
}

export function ChatThreadClient({
  conversationId,
  listing,
  initialMessages,
  currentUserId,
  otherParticipant,
}: ChatThreadClientProps) {
  const chat = useOptionalChat()
  const [messages, setMessages] = useState(initialMessages)
  const bottomRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    void markConversationAsRead(conversationId).then(() => {
      dispatchChatUpdated()
      chat?.refreshUnread()
    })
  }, [conversationId, chat])

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`bc-chat-thread-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bc_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const incoming = payload.new as BcMessage
          setMessages((current) => {
            if (current.some((item) => item.id === incoming.id)) {
              return current
            }
            return [...current, incoming]
          })

          if (incoming.sender_id !== currentUserId) {
            void markConversationAsRead(conversationId).then(() => {
              dispatchChatUpdated()
              chat?.refreshUnread()
            })
          }
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [conversationId, currentUserId, chat])

  return (
    <div className="flex h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] flex-col">
      <div className="sticky top-0 z-10 -mx-4 space-y-3 bg-surface px-4 pb-3 pt-1">
        <ChatParticipantHeader
          displayName={otherParticipant.displayName}
          avatarUrl={otherParticipant.avatarUrl}
          memberSince={otherParticipant.memberSince}
        />
        <ChatListingHeader listing={listing} />
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pb-4">
        {messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-fg-muted">
            Envie a primeira mensagem para iniciar a conversa.
          </p>
        ) : (
          messages.map((message) => (
            <ChatMessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender_id === currentUserId}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="sticky bottom-0 -mx-4 bg-surface px-4">
        <ChatComposer conversationId={conversationId} />
      </div>
    </div>
  )
}

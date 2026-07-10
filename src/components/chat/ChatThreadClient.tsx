'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { markConversationAsRead } from '@/features/chat/actions'
import { ChatComposer } from '@/components/chat/ChatComposer'
import { ChatListingHeader } from '@/components/chat/ChatListingHeader'
import { ChatMessageBubble } from '@/components/chat/ChatMessageBubble'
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
}

export function ChatThreadClient({
  conversationId,
  listing,
  initialMessages,
  currentUserId,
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
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <div className="mb-3 flex items-center gap-2">
        <Link
          href="/chat"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-raised text-fg ring-1 ring-surface-border"
          aria-label="Voltar para conversas"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-base font-semibold text-fg">Conversa</h1>
      </div>

      <ChatListingHeader listing={listing} />

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pb-4">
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

      <div className="sticky bottom-0 -mx-4">
        <ChatComposer conversationId={conversationId} />
      </div>
    </div>
  )
}

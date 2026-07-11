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
import type { BcMessage } from '@/types/database'

type ChatContextValue = {
  userId: string | null
  unreadCount: number
  isLoading: boolean
  refreshUnread: () => Promise<void>
  notifyChatUpdated: () => void
}

const ChatContext = createContext<ChatContextValue | null>(null)

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  const refreshUnread = useCallback(async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setUserId(null)
      setUnreadCount(0)
      setIsLoading(false)
      return
    }

    setUserId(user.id)

    const { data: conversations, error: convError } = await supabase
      .from('bc_conversations')
      .select('id')
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)

    if (convError || !conversations?.length) {
      setUnreadCount(0)
      setIsLoading(false)
      return
    }

    const conversationIds = conversations.map((item) => item.id)

    const { data: reads } = await supabase
      .from('bc_conversation_reads')
      .select('conversation_id, last_read_at')
      .eq('user_id', user.id)
      .in('conversation_id', conversationIds)

    const readsByConversation = new Map(
      (reads ?? []).map((read) => [read.conversation_id, read.last_read_at as string])
    )

    let total = 0

    for (const conversationId of conversationIds) {
      const lastReadAt = readsByConversation.get(conversationId)
      let query = supabase
        .from('bc_messages')
        .select('id', { count: 'exact', head: true })
        .eq('conversation_id', conversationId)
        .neq('sender_id', user.id)

      if (lastReadAt) {
        query = query.gt('created_at', lastReadAt)
      }

      const { count } = await query
      total += count ?? 0
    }

    setUnreadCount(total)
    setIsLoading(false)
  }, [])

  const notifyChatUpdated = useCallback(() => {
    void refreshUnread()
  }, [refreshUnread])

  useEffect(() => {
    void refreshUnread()
  }, [refreshUnread])

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel('bc-chat-unread')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bc_messages' },
        () => {
          void refreshUnread()
        }
      )
      .subscribe()

    function onChatUpdated() {
      void refreshUnread()
    }

    window.addEventListener('bc-chat-updated', onChatUpdated)

    return () => {
      window.removeEventListener('bc-chat-updated', onChatUpdated)
      void supabase.removeChannel(channel)
    }
  }, [refreshUnread])

  const value = useMemo(
    () => ({
      userId,
      unreadCount,
      isLoading,
      refreshUnread,
      notifyChatUpdated,
    }),
    [userId, unreadCount, isLoading, refreshUnread, notifyChatUpdated]
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within ChatProvider')
  }
  return context
}

export function useOptionalChat() {
  return useContext(ChatContext)
}

export function dispatchChatUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('bc-chat-updated'))
  }
}

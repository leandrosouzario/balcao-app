'use client'

import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { ListingImage } from '@/components/listings/ListingImage'
import { formatPrice } from '@/lib/format'
import type { ConversationPreview } from '@/types/database'

type ChatInboxListProps = {
  conversations: ConversationPreview[]
}

function formatPreviewTime(value: string | undefined) {
  if (!value) return ''
  const date = new Date(value)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()

  if (isToday) {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
}

function getPreviewText(conversation: ConversationPreview) {
  if (!conversation.last_message) {
    return 'Nenhuma mensagem ainda'
  }

  if (conversation.last_message.message_type === 'image') {
    return 'Imagem'
  }

  return conversation.last_message.body ?? ''
}

export function ChatInboxList({ conversations }: ChatInboxListProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-surface-border bg-surface-raised/40 px-6 py-12 text-center">
        <div className="mb-4 rounded-2xl bg-surface-raised p-4 ring-1 ring-surface-border">
          <MessageCircle className="h-8 w-8 text-fg-muted" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-fg">Nenhuma conversa ainda</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-fg-muted">
          Toque em &quot;Conversar no Chat&quot; em um anúncio para iniciar.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {conversations.map((conversation) => {
        const cover = conversation.listing.images[0] ?? null
        const preview = getPreviewText(conversation)
        const time = formatPreviewTime(conversation.last_message?.created_at)

        return (
          <Link
            key={conversation.id}
            href={`/chat/${conversation.id}`}
            className="flex gap-3 rounded-xl bg-surface-raised p-3 ring-1 ring-surface-border active:opacity-90"
          >
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
              <ListingImage
                src={cover}
                alt={conversation.listing.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-sm font-medium text-fg">
                  {conversation.listing.title}
                </p>
                {time ? (
                  <span className="shrink-0 text-[10px] text-fg-subtle">{time}</span>
                ) : null}
              </div>
              <p className="text-xs font-medium text-fg-muted">
                {formatPrice(conversation.listing.price)}
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="truncate text-sm text-fg-muted">{preview}</p>
                {conversation.unread_count > 0 ? (
                  <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-semibold text-white">
                    {conversation.unread_count > 9
                      ? '9+'
                      : conversation.unread_count}
                  </span>
                ) : null}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

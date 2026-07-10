'use client'

import type { BcMessage } from '@/types/database'
import { ChatMessageImage } from '@/components/chat/ChatMessageImage'

type ChatMessageBubbleProps = {
  message: BcMessage
  isOwn: boolean
}

function formatMessageTime(value: string) {
  const date = new Date(value)
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ChatMessageBubble({ message, isOwn }: ChatMessageBubbleProps) {
  const alignment = isOwn ? 'items-end' : 'items-start'
  const bubbleStyles = isOwn
    ? 'bg-accent text-white'
    : 'bg-surface-raised text-fg ring-1 ring-surface-border'

  return (
    <div className={`flex flex-col gap-1 ${alignment}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${bubbleStyles} ${
          isOwn ? 'rounded-br-md' : 'rounded-bl-md'
        }`}
      >
        {message.message_type === 'image' && message.image_url ? (
          <ChatMessageImage
            imageRef={message.image_url}
            alt="Imagem enviada no chat"
          />
        ) : (
          <p className="whitespace-pre-wrap break-words">{message.body}</p>
        )}
      </div>
      <span className="px-1 text-[10px] text-fg-subtle">
        {formatMessageTime(message.created_at)}
      </span>
    </div>
  )
}

import {
  ALLOWED_CHAT_IMAGE_TYPES,
  MAX_CHAT_IMAGE_BYTES,
} from '@/features/chat/constants'

export function getChatImagePublicUrl(path: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
  return `${baseUrl}/storage/v1/object/public/bc-chat-images/${path}`
}

export function isChatImageStoragePath(value: string): boolean {
  return !value.startsWith('http')
}

export function chatStoragePathFromPublicUrl(url: string): string | null {
  const marker = '/storage/v1/object/public/bc-chat-images/'
  const index = url.indexOf(marker)
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + marker.length))
}

export function validateChatMessageBody(body: string): string | null {
  const trimmed = body.trim()
  if (!trimmed) return 'Digite uma mensagem.'
  if (trimmed.length > 4000) return 'Mensagem muito longa (máx. 4000 caracteres).'
  return null
}

export function validateChatImageFile(file: File): string | null {
  if (
    !ALLOWED_CHAT_IMAGE_TYPES.includes(
      file.type as (typeof ALLOWED_CHAT_IMAGE_TYPES)[number]
    )
  ) {
    return 'Use JPEG, PNG ou WebP.'
  }

  if (file.size > MAX_CHAT_IMAGE_BYTES * 4) {
    return 'Imagem muito grande. Tente outra foto.'
  }

  return null
}

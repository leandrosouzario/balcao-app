export const CHAT_IMAGES_BUCKET = 'bc-chat-images'

export const MAX_CHAT_IMAGE_BYTES = 3 * 1024 * 1024

export const CHAT_IMAGE_MAX_EDGE = 1600

export const CHAT_IMAGE_QUALITY = 0.82

export const CHAT_MESSAGES_PAGE_SIZE = 50

export const ALLOWED_CHAT_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

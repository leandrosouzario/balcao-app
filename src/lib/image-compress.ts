import {
  CHAT_IMAGE_MAX_EDGE,
  CHAT_IMAGE_QUALITY,
  MAX_CHAT_IMAGE_BYTES,
} from '@/features/chat/constants'

type CompressResult = {
  file: File
  wasCompressed: boolean
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }

    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Não foi possível ler a imagem.'))
    }

    image.src = url
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Não foi possível comprimir a imagem.'))
          return
        }
        resolve(blob)
      },
      type,
      quality
    )
  })
}

async function encodeWithQuality(
  canvas: HTMLCanvasElement,
  baseName: string
): Promise<File> {
  const supportsWebp =
    typeof canvas.toDataURL === 'function' &&
    canvas.toDataURL('image/webp').startsWith('data:image/webp')

  const attempts: Array<{ type: string; quality: number; ext: string }> =
    supportsWebp
      ? [
          { type: 'image/webp', quality: CHAT_IMAGE_QUALITY, ext: 'webp' },
          { type: 'image/webp', quality: 0.7, ext: 'webp' },
          { type: 'image/jpeg', quality: CHAT_IMAGE_QUALITY, ext: 'jpg' },
          { type: 'image/jpeg', quality: 0.65, ext: 'jpg' },
        ]
      : [
          { type: 'image/jpeg', quality: CHAT_IMAGE_QUALITY, ext: 'jpg' },
          { type: 'image/jpeg', quality: 0.65, ext: 'jpg' },
        ]

  let lastBlob: Blob | null = null

  for (const attempt of attempts) {
    const blob = await canvasToBlob(canvas, attempt.type, attempt.quality)
    lastBlob = blob
    if (blob.size <= MAX_CHAT_IMAGE_BYTES) {
      return new File([blob], `${baseName}.${attempt.ext}`, { type: attempt.type })
    }
  }

  if (!lastBlob) {
    throw new Error('Não foi possível comprimir a imagem.')
  }

  if (lastBlob.size > MAX_CHAT_IMAGE_BYTES) {
    throw new Error(
      'Não foi possível reduzir a imagem o suficiente. Tente outra foto.'
    )
  }

  const fallback = attempts[attempts.length - 1]
  return new File([lastBlob], `${baseName}.${fallback.ext}`, {
    type: fallback.type,
  })
}

export async function compressImageForChat(file: File): Promise<CompressResult> {
  const image = await loadImage(file)
  const maxEdge = Math.max(image.naturalWidth, image.naturalHeight)

  const needsResize = maxEdge > CHAT_IMAGE_MAX_EDGE
  const needsCompress = file.size > MAX_CHAT_IMAGE_BYTES

  if (!needsResize && !needsCompress && file.size <= MAX_CHAT_IMAGE_BYTES) {
    return { file, wasCompressed: false }
  }

  const scale =
    maxEdge > CHAT_IMAGE_MAX_EDGE ? CHAT_IMAGE_MAX_EDGE / maxEdge : 1

  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Não foi possível processar a imagem.')
  }

  context.drawImage(image, 0, 0, width, height)

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'chat-image'
  const compressed = await encodeWithQuality(canvas, baseName)

  return { file: compressed, wasCompressed: true }
}

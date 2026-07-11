'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CHAT_IMAGES_BUCKET } from '@/features/chat/constants'
import { isChatImageStoragePath } from '@/features/chat/validation'

type ChatMessageImageProps = {
  imageRef: string
  alt: string
}

export function ChatMessageImage({ imageRef, alt }: ChatMessageImageProps) {
  const [src, setSrc] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function resolveUrl() {
      if (!isChatImageStoragePath(imageRef)) {
        setSrc(imageRef)
        return
      }

      const supabase = createClient()
      const { data, error: signError } = await supabase.storage
        .from(CHAT_IMAGES_BUCKET)
        .createSignedUrl(imageRef, 60 * 60)

      if (cancelled) return

      if (signError || !data?.signedUrl) {
        setError(true)
        return
      }

      setSrc(data.signedUrl)
    }

    void resolveUrl()

    return () => {
      cancelled = true
    }
  }, [imageRef])

  if (error) {
    return (
      <p className="text-xs text-fg-muted">Não foi possível carregar a imagem.</p>
    )
  }

  if (!src) {
    return (
      <div className="h-40 w-48 animate-pulse rounded-lg bg-surface" aria-hidden="true" />
    )
  }

  return (
    <a href={src} target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="max-h-64 w-full rounded-lg object-cover"
      />
    </a>
  )
}

'use client'

import { useRef, useState, useTransition } from 'react'
import { ImagePlus, Loader2, Send } from 'lucide-react'
import { compressImageForChat } from '@/lib/image-compress'
import { sendImageMessage, sendTextMessage } from '@/features/chat/actions'
import { validateChatImageFile } from '@/features/chat/validation'
import { dispatchChatUpdated } from '@/components/chat/ChatProvider'

type ChatComposerProps = {
  conversationId: string
}

export function ChatComposer({ conversationId }: ChatComposerProps) {
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [preparingImage, setPreparingImage] = useState(false)
  const [pending, startTransition] = useTransition()
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleSendText() {
    const trimmed = body.trim()
    if (!trimmed || pending) return

    setError(null)
    startTransition(async () => {
      const result = await sendTextMessage(conversationId, trimmed)
      if (result.error) {
        setError(result.error)
        return
      }
      setBody('')
      dispatchChatUpdated()
    })
  }

  async function handleImageSelected(file: File) {
    const validationError = validateChatImageFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setPreparingImage(true)

    try {
      const { file: compressed } = await compressImageForChat(file)
      const formData = new FormData()
      formData.set('image', compressed)

      startTransition(async () => {
        const result = await sendImageMessage(conversationId, formData)
        if (result.error) {
          setError(result.error)
          return
        }
        dispatchChatUpdated()
      })
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Não foi possível preparar a imagem.'
      )
    } finally {
      setPreparingImage(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const busy = pending || preparingImage

  return (
    <div className="space-y-2 border-t border-surface-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      {error ? (
        <p className="text-xs text-red-400" role="alert">
          {error}
        </p>
      ) : null}
      {preparingImage ? (
        <p className="text-xs text-fg-muted">Preparando imagem…</p>
      ) : null}
      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void handleImageSelected(file)
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-fg-muted ring-1 ring-surface-border disabled:opacity-60"
          aria-label="Enviar imagem"
        >
          {preparingImage ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
        </button>
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={1}
          placeholder="Escreva uma mensagem…"
          disabled={busy}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              handleSendText()
            }
          }}
          className="min-h-11 max-h-32 flex-1 resize-none rounded-xl bg-surface-raised px-3 py-2.5 text-sm text-fg ring-1 ring-surface-border placeholder:text-fg-subtle focus:outline-none focus:ring-accent/50"
        />
        <button
          type="button"
          disabled={busy || !body.trim()}
          onClick={handleSendText}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-white disabled:opacity-60"
          aria-label="Enviar mensagem"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  )
}

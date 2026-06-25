'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { Loader2, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useListingFormGuard } from '@/components/layout/ListingFormGuardContext'
import { uploadListingImagesFromBrowser } from '@/features/listings/client-upload'
import {
  createListingDraft,
  deleteListingDraft,
  saveListingImages,
  updateListingDraft,
} from '@/features/listings/actions'
import { LISTING_CATEGORIES } from '@/features/listings/constants'
import { validateImageFiles } from '@/features/listings/validation'
import { getProfileUrl } from '@/lib/profile'
import type { BcListing } from '@/types/database'

type ListingFormProps = {
  mode: 'create' | 'edit'
  listing?: BcListing
  listingLocation?: string | null
}

type PreviewImage = {
  id: string
  url: string
  existing?: boolean
  file?: File
}

function createPreviewId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function ListingForm({ mode, listing, listingLocation }: ListingFormProps) {
  const { setDirty } = useListingFormGuard()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState(listing?.title ?? '')
  const [description, setDescription] = useState(listing?.description ?? '')
  const [previews, setPreviews] = useState<PreviewImage[]>(() =>
    (listing?.images ?? []).map((url) => ({
      id: url,
      url,
      existing: true,
    }))
  )

  const existingImages = useMemo(
    () => previews.filter((item) => item.existing).map((item) => item.url),
    [previews]
  )

  const newFiles = useMemo(
    () => previews.filter((item) => item.file).map((item) => item.file!),
    [previews]
  )

  const initialTitle = listing?.title ?? ''
  const initialDescription = listing?.description ?? ''

  const isDirty = useMemo(() => {
    if (mode === 'create') {
      return Boolean(title.trim() || description.trim())
    }
    return (
      title.trim() !== initialTitle.trim() ||
      description.trim() !== initialDescription.trim()
    )
  }, [description, initialDescription, initialTitle, mode, title])

  useEffect(() => {
    setDirty(isDirty)
    return () => setDirty(false)
  }, [isDirty, setDirty])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    if (files.length === 0) return

    const validationError = validateImageFiles(files)
    if (validationError) {
      setError(validationError)
      event.target.value = ''
      return
    }

    if (previews.length + files.length > 8) {
      setError('Máximo de 8 imagens por anúncio.')
      event.target.value = ''
      return
    }

    const newPreviews = files.map((file) => ({
      id: createPreviewId(),
      url: URL.createObjectURL(file),
      existing: false as const,
      file,
    }))

    setPreviews((current) => [...current, ...newPreviews])
    setError(null)
    event.target.value = ''
  }

  function removePreview(preview: PreviewImage) {
    setPreviews((current) => current.filter((item) => item.id !== preview.id))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const form = event.currentTarget
    const formData = new FormData(form)

    if (existingImages.length + newFiles.length > 8) {
      setError('Máximo de 8 imagens por anúncio.')
      return
    }

    const imageValidationError = validateImageFiles(newFiles)
    if (imageValidationError) {
      setError(imageValidationError)
      return
    }

    startTransition(async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError('Sessão expirada. Faça login novamente.')
        return
      }

      let listingId = listing?.id

      if (mode === 'create') {
        const draft = await createListingDraft(formData)
        if (draft.error || !draft.listingId) {
          setError(draft.error ?? 'Não foi possível criar o anúncio.')
          return
        }
        listingId = draft.listingId
      } else {
        const draft = await updateListingDraft(listing!.id, formData)
        if (draft.error) {
          setError(draft.error)
          return
        }
      }

      let uploadedUrls: string[] = []

      if (newFiles.length > 0 && listingId) {
        const upload = await uploadListingImagesFromBrowser(
          user.id,
          listingId,
          newFiles
        )

        if (upload.error) {
          if (mode === 'create') {
            await deleteListingDraft(listingId)
          }
          setError(upload.error)
          return
        }

        uploadedUrls = upload.urls
      }

      const allImages = [...existingImages, ...uploadedUrls]
      const saveResult = await saveListingImages(listingId!, allImages)

      if (saveResult?.error) {
        setError(saveResult.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error ? (
        <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/20">
          {error}
        </p>
      ) : null}

      {listingLocation ? (
        <div className="space-y-1.5">
          <span className="text-sm font-medium text-fg-muted">Localização</span>
          <div className="rounded-xl bg-surface-raised px-3 py-2.5 ring-1 ring-surface-border">
            <p className="text-sm text-fg">{listingLocation}</p>
            <p className="mt-1 text-xs text-fg-muted">
              {mode === 'create'
                ? 'Definida pelo seu perfil.'
                : 'Registrada na publicação do anúncio.'}{' '}
              Para alterar o perfil, acesse o{' '}
              <a
                href={getProfileUrl()}
                className="text-accent underline-offset-2 hover:underline"
              >
                Painel Corporativo
              </a>
              .
            </p>
          </div>
        </div>
      ) : null}

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-fg-muted">Título *</span>
        <input
          name="title"
          required
          minLength={3}
          maxLength={120}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder='Ex.: MacBook Pro 14" M3'
          className="h-11 w-full rounded-xl bg-surface-raised px-3 text-sm ring-1 ring-surface-border focus:outline-none focus:ring-accent"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-fg-muted">Descrição</span>
        <textarea
          name="description"
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Detalhes, estado de conservação, motivo da venda..."
          className="w-full rounded-xl bg-surface-raised px-3 py-2.5 text-sm ring-1 ring-surface-border focus:outline-none focus:ring-accent"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-fg-muted">Preço (R$) *</span>
          <input
            name="price"
            type="number"
            min={0}
            step="0.01"
            required
            defaultValue={listing?.price ?? ''}
            className="h-11 w-full rounded-xl bg-surface-raised px-3 text-sm ring-1 ring-surface-border focus:outline-none focus:ring-accent"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-fg-muted">Categoria</span>
          <select
            name="category"
            defaultValue={listing?.category ?? ''}
            className="h-11 w-full rounded-xl bg-surface-raised px-3 text-sm ring-1 ring-surface-border focus:outline-none focus:ring-accent"
          >
            <option value="">Selecione</option>
            {LISTING_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-fg-muted">
          Local / unidade de trabalho
        </span>
        <input
          name="workplace_location"
          defaultValue={listing?.workplace_location ?? ''}
          placeholder="Ex.: Matriz SP, Torre B"
          className="h-11 w-full rounded-xl bg-surface-raised px-3 text-sm ring-1 ring-surface-border focus:outline-none focus:ring-accent"
        />
      </label>

      <div className="space-y-2">
        <span className="text-sm font-medium text-fg-muted">Fotos</span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {previews.map((preview) => (
            <div
              key={preview.id}
              className="relative aspect-square overflow-hidden rounded-xl bg-surface-raised ring-1 ring-surface-border"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.url}
                alt="Pré-visualização"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removePreview(preview)}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                aria-label="Remover imagem"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {previews.length < 8 ? (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl bg-surface-raised text-fg-muted ring-1 ring-dashed ring-surface-border transition hover:text-fg-muted">
              <span className="text-2xl leading-none">+</span>
              <span className="text-[11px]">Adicionar</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
          ) : null}
        </div>
        <p className="text-xs text-fg-muted">
          Até 8 imagens, JPG/PNG/WebP, máx. 5 MB cada. Upload direto para o
          Storage.
        </p>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-medium text-white transition hover:bg-accent-muted disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {mode === 'create' ? 'Publicar anúncio' : 'Salvar alterações'}
      </button>
    </form>
  )
}

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

type ListingBackButtonProps = {
  mode: 'modal' | 'page'
  returnTo?: string | null
  onBack?: () => void
}

const backLinkClassName =
  'inline-flex min-h-[44px] items-center gap-1.5 text-sm text-fg-muted transition hover:text-fg touch-manipulation [-webkit-tap-highlight-color:transparent]'

export function ListingBackButton({ mode, returnTo, onBack }: ListingBackButtonProps) {
  const router = useRouter()

  if (mode === 'modal') {
    return (
      <button
        type="button"
        onClick={onBack ?? (() => router.back())}
        className={backLinkClassName}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Voltar
      </button>
    )
  }

  if (returnTo) {
    return (
      <Link href={returnTo} className={backLinkClassName}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Voltar
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          router.back()
        } else {
          router.push('/')
        }
      }}
      className={backLinkClassName}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Voltar
    </button>
  )
}

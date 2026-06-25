import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { getProfileUrl, type ListingPublishBlockReason } from '@/lib/profile'

type ListingLocationGateProps = {
  reason: ListingPublishBlockReason
}

const MESSAGES: Record<
  ListingPublishBlockReason,
  { title: string; description: string }
> = {
  incomplete_location: {
    title: 'Complete sua localização',
    description:
      'Para publicar anúncios, informe UF e cidade no seu perfil do Painel Corporativo.',
  },
  non_brazil: {
    title: 'Publicação indisponível',
    description:
      'No momento, apenas perfis com país Brasil podem publicar anúncios. Ajuste seu perfil se necessário.',
  },
}

export function ListingLocationGate({ reason }: ListingLocationGateProps) {
  const { title, description } = MESSAGES[reason]
  const profileUrl = getProfileUrl()

  return (
    <div className="rounded-2xl bg-surface-raised p-6 ring-1 ring-surface-border">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface ring-1 ring-surface-border">
          <MapPin className="h-6 w-6 text-fg-muted" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-fg">{title}</h2>
          <p className="text-sm leading-relaxed text-fg-muted">{description}</p>
        </div>
        <Link
          href={profileUrl}
          className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white transition hover:bg-accent-muted"
        >
          Ir para meu perfil
        </Link>
      </div>
    </div>
  )
}

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { formatMemberSince } from '@/lib/format'

type ChatParticipantHeaderProps = {
  displayName: string
  avatarUrl: string | null
  memberSince: string
  backHref?: string
}

export function ChatParticipantHeader({
  displayName,
  avatarUrl,
  memberSince,
  backHref = '/chat',
}: ChatParticipantHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href={backHref}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-raised text-fg ring-1 ring-surface-border"
        aria-label="Voltar para conversas"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>

      <ProfileAvatar
        src={avatarUrl}
        alt={displayName}
        className="h-12 w-12 rounded-full"
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold text-fg">{displayName}</p>
        <p className="truncate text-xs text-fg-muted">
          {formatMemberSince(memberSince)}
        </p>
      </div>
    </div>
  )
}

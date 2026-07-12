import { EmptyImagePlaceholder } from '@/components/ui/EmptyImagePlaceholder'

type ProfileAvatarProps = {
  src?: string | null
  alt: string
  className?: string
}

export function ProfileAvatar({
  src,
  alt,
  className = 'h-12 w-12 rounded-full',
}: ProfileAvatarProps) {
  if (!src) {
    return (
      <EmptyImagePlaceholder
        className={`shrink-0 ring-1 ring-surface-border ${className}`}
        label={`${alt} — sem foto de perfil`}
      />
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`shrink-0 object-cover ring-1 ring-surface-border ${className}`}
    />
  )
}

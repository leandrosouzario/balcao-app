import { ImageIcon } from 'lucide-react'

type ListingImageProps = {
  src?: string | null
  alt: string
  className?: string
  priority?: boolean
}

export function ListingImage({
  src,
  alt,
  className = '',
  priority = false,
}: ListingImageProps) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-raised ${className}`}
      >
        <ImageIcon className="h-10 w-10 text-fg-subtle" aria-hidden="true" />
        <span className="sr-only">Sem imagem</span>
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      className={`object-cover ${className}`}
    />
  )
}

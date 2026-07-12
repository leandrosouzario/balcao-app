type EmptyImagePlaceholderProps = {
  className?: string
  label?: string
}

export function EmptyImagePlaceholder({
  className = '',
  label = 'Sem imagem',
}: EmptyImagePlaceholderProps) {
  return (
    <div
      className={`relative overflow-hidden bg-surface-raised ${className}`}
      role="img"
      aria-label={label}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, transparent, transparent 6px, rgb(var(--fg-subtle) / 0.35) 6px, rgb(var(--fg-subtle) / 0.35) 7px)',
        }}
      />
      <div className="absolute inset-0 bg-surface-raised/70" />
    </div>
  )
}

import type { LucideIcon } from 'lucide-react'

type EmptyStateProps = {
  title: string
  description: string
  icon: LucideIcon
  children?: React.ReactNode
}

export function EmptyState({
  title,
  description,
  icon: Icon,
  children,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-surface-border bg-surface-raised/40 px-6 py-12 text-center">
      <div className="mb-4 rounded-2xl bg-surface-raised p-4 ring-1 ring-surface-border">
        <Icon className="h-8 w-8 text-fg-muted" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-fg">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-fg-muted">
        {description}
      </p>
      {children ? <div className="mt-5">{children}</div> : null}
    </div>
  )
}

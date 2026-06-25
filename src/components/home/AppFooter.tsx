import Link from 'next/link'

export function AppFooter() {
  return (
    <footer className="border-t border-surface-border pt-6 text-center">
      <p className="text-sm font-medium text-fg-muted">Balcão Corporativo</p>
      <Link
        href="/menu/sobre"
        className="mt-1 inline-block text-xs text-fg-muted transition hover:text-fg-muted"
      >
        Sobre
      </Link>
      <p className="mt-2 text-[11px] text-fg-subtle">Versão MVP 0.1.4</p>
    </footer>
  )
}

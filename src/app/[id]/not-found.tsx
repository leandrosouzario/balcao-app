import Link from 'next/link'
import { PublicShell } from '@/components/layout/PublicShell'

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto flex min-h-[50dvh] max-w-md flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-xl font-semibold">Anúncio não encontrado</h1>
        <p className="text-sm text-fg-muted">
          Este anúncio não existe, foi removido ou não está mais disponível.
        </p>
        <Link
          href="/"
          className="rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white"
        >
          Voltar ao feed
        </Link>
      </div>
    </PublicShell>
  )
}

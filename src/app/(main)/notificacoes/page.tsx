import Link from 'next/link'
import { PublicShell } from '@/components/layout/PublicShell'
import { ChevronRight } from 'lucide-react'

export default function NotificacoesPage() {
  return (
    <PublicShell>
      <div className="space-y-4 py-8 text-center">
        <h1 className="text-xl font-semibold text-fg">Notificações</h1>
        <p className="text-sm text-fg-muted">Em breve você receberá alertas aqui.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-accent"
        >
          Voltar ao início
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </PublicShell>
  )
}

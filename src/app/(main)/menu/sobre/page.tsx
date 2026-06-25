import Link from 'next/link'
import { PublicShell } from '@/components/layout/PublicShell'

export default function SobrePage() {
  return (
    <PublicShell>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-fg">Sobre</h1>
        <p className="text-sm leading-relaxed text-fg-muted">
          Balcão Corporativo é o marketplace interno para compra e venda entre
          colaboradores. MVP em evolução.
        </p>
        <Link href="/menu" className="text-sm text-accent">
          Voltar ao menu
        </Link>
      </div>
    </PublicShell>
  )
}

import Link from 'next/link'
import { PublicShell } from '@/components/layout/PublicShell'

export default function AjudaPage() {
  return (
    <PublicShell>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-fg">Ajuda</h1>
        <p className="text-sm leading-relaxed text-fg-muted">
          Central de ajuda em construção. Em caso de dúvidas, fale com o time de
          TI.
        </p>
        <Link href="/menu" className="text-sm text-accent">
          Voltar ao menu
        </Link>
      </div>
    </PublicShell>
  )
}

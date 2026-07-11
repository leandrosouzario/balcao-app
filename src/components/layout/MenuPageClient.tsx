'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronRight,
  Heart,
  HelpCircle,
  Info,
  LogOut,
  Package,
  ShoppingBag,
  UserCircle,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ThemeToggleRow } from '@/components/theme/ThemeToggleRow'

type MenuPageClientProps = {
  isLoggedIn: boolean
}

type MenuItem = {
  label: string
  href?: string
  icon: React.ComponentType<{ className?: string }>
  disabled?: boolean
  onClick?: () => void
}

export function MenuPageClient({ isLoggedIn }: MenuPageClientProps) {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.refresh()
    router.push('/')
  }

  const profileUrl = process.env.NEXT_PUBLIC_AUTH_PROFILE_URL ?? 'https://auth.leandrosouza.info/perfil'

  const items: MenuItem[] = [
    {
      label: 'Perfil',
      href: profileUrl,
      icon: UserCircle,
      disabled: !isLoggedIn,
    },
    {
      label: 'Meus anúncios',
      href: '/meus-anuncios',
      icon: Package,
      disabled: !isLoggedIn,
    },
    {
      label: 'Favoritos',
      href: '/favoritos',
      icon: Heart,
      disabled: !isLoggedIn,
    },
    {
      label: 'Minhas compras',
      icon: ShoppingBag,
      disabled: true,
    },
    {
      label: 'Minhas vendas',
      icon: ShoppingBag,
      disabled: true,
    },
    {
      label: 'Sobre',
      href: '/menu/sobre',
      icon: Info,
    },
    {
      label: 'Ajuda',
      href: '/menu/ajuda',
      icon: HelpCircle,
    },
    {
      label: 'Sair',
      icon: LogOut,
      disabled: !isLoggedIn,
      onClick: handleLogout,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-fg">Menu</h1>
        <p className="mt-1 text-sm text-fg-muted">
          {isLoggedIn
            ? 'Gerencie sua conta e preferências.'
            : 'Entre para acessar seus anúncios.'}
        </p>
      </div>

      <ul className="divide-y divide-surface-border overflow-hidden rounded-2xl bg-surface-raised ring-1 ring-surface-border">
        <ThemeToggleRow />
        {items.map((item) => {
          const Icon = item.icon
          const content = (
            <>
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5 shrink-0 text-fg-muted" />
                <span>{item.label}</span>
              </span>
              {!item.disabled && item.href ? (
                <ChevronRight className="h-4 w-4 text-fg-subtle" />
              ) : null}
            </>
          )

          if (item.disabled) {
            return (
              <li
                key={item.label}
                className="flex items-center justify-between px-4 py-3.5 text-sm text-fg-subtle"
                aria-disabled="true"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </span>
                <span className="text-xs text-fg-subtle">Em breve</span>
              </li>
            )
          }

          if (item.onClick) {
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm text-fg transition hover:bg-surface"
                >
                  {content}
                </button>
              </li>
            )
          }

          return (
            <li key={item.label}>
              <Link
                href={item.href!}
                className="flex items-center justify-between px-4 py-3.5 text-sm text-fg transition hover:bg-surface"
              >
                {content}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Home,
  Search,
  PlusCircle,
  MessageCircle,
  UserCircle,
  Menu,
} from 'lucide-react'
import { useOptionalListingFormGuard } from '@/components/layout/ListingFormGuardContext'

const AUTH_PROFILE_URL = process.env.NEXT_PUBLIC_AUTH_PROFILE_URL ?? 'https://auth.leandrosouza.info/perfil'

const NAV_ITEMS = [
  { href: '/', label: 'Início', icon: Home, disabled: false, external: false },
  { href: '/buscar', label: 'Buscar', icon: Search, disabled: false, external: false },
  { href: '/anunciar', label: 'Anunciar', icon: PlusCircle, disabled: false, external: false },
  { href: '', label: 'Chat', icon: MessageCircle, disabled: true, external: false },
  { href: AUTH_PROFILE_URL, label: 'Perfil', icon: UserCircle, disabled: false, external: true },
  { href: '/menu', label: 'Menu', icon: Menu, disabled: false, external: false },
] as const

const LEAVE_FORM_MESSAGE =
  'Os dados do anúncio atual serão perdidos. Deseja sair?'

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

function isListingFormRoute(pathname: string) {
  return pathname === '/anunciar' || pathname.startsWith('/anunciar/')
}

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const formGuard = useOptionalListingFormGuard()

  function handleNavigate(event: React.MouseEvent, href: string, active: boolean) {
    if (active) return

    const shouldConfirm =
      formGuard?.isDirty && isListingFormRoute(pathname)

    if (shouldConfirm) {
      event.preventDefault()
      if (window.confirm(LEAVE_FORM_MESSAGE)) {
        formGuard.setDirty(false)
        router.push(href)
      }
    }
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-surface-border/80 bg-surface/95 backdrop-blur-md"
      aria-label="Navegação principal"
    >
      <div className="mx-auto flex max-w-6xl items-stretch justify-around px-1 pb-[env(safe-area-inset-bottom)] pt-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = !item.disabled && isActive(pathname, item.href)

          if (item.disabled) {
            return (
              <span
                key={item.label}
                className="flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-fg-subtle"
                aria-disabled="true"
                title="Em breve"
              >
                <Icon className="h-5 w-5" strokeWidth={1.75} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </span>
            )
          }

          if (item.external) {
            return (
              <a
                key={item.label}
                href={item.href}
                className="flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 transition text-fg-muted hover:text-fg-muted"
              >
                <Icon className="h-5 w-5" strokeWidth={1.75} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </a>
            )
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={(event) => handleNavigate(event, item.href, active)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 transition ${
                active ? 'text-accent' : 'text-fg-muted hover:text-fg-muted'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

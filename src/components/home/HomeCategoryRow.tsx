'use client'

import { Car, Home, Package, LayoutGrid } from 'lucide-react'

const HOME_CATEGORIES = [
  { id: 'todos', label: 'Todos', icon: LayoutGrid, active: true },
  { id: 'veiculos', label: 'Veículos', icon: Car, active: false },
  { id: 'imoveis', label: 'Imóveis', icon: Home, active: false },
  { id: 'produtos', label: 'Produtos', icon: Package, active: false },
] as const

export function HomeCategoryRow() {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {HOME_CATEGORIES.map((category) => {
        const Icon = category.icon
        return (
          <button
            key={category.id}
            type="button"
            className={`flex shrink-0 flex-col items-center gap-1.5 rounded-xl px-4 py-2.5 transition ${
              category.active
                ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                : 'bg-surface-raised text-fg-muted ring-1 ring-surface-border'
            }`}
            aria-pressed={category.active}
          >
            <Icon className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium">{category.label}</span>
          </button>
        )
      })}
    </div>
  )
}

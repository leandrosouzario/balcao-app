'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

export function HomeSearchBar() {
  const router = useRouter()
  const [keyword, setKeyword] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const q = keyword.trim()
    if (!q) return
    router.push(`/buscar?q=${encodeURIComponent(q)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <label className="sr-only" htmlFor="home-search">
        Buscar anúncios
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
        aria-hidden="true"
      />
      <input
        id="home-search"
        type="search"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="Buscar milhões de anúncios..."
        className="h-11 w-full rounded-xl bg-surface-raised pl-10 pr-3 text-sm text-fg ring-1 ring-surface-border placeholder:text-fg-muted focus:outline-none focus:ring-accent"
        enterKeyHint="search"
        autoComplete="off"
      />
    </form>
  )
}

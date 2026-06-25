'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type ListingFormGuardContextValue = {
  isDirty: boolean
  setDirty: (dirty: boolean) => void
}

const ListingFormGuardContext =
  createContext<ListingFormGuardContextValue | null>(null)

export function ListingFormGuardProvider({ children }: { children: ReactNode }) {
  const [isDirty, setIsDirty] = useState(false)

  const setDirty = useCallback((dirty: boolean) => {
    setIsDirty(dirty)
  }, [])

  const value = useMemo(
    () => ({ isDirty, setDirty }),
    [isDirty, setDirty]
  )

  return (
    <ListingFormGuardContext.Provider value={value}>
      {children}
    </ListingFormGuardContext.Provider>
  )
}

export function useListingFormGuard() {
  const context = useContext(ListingFormGuardContext)
  if (!context) {
    throw new Error(
      'useListingFormGuard must be used within ListingFormGuardProvider'
    )
  }
  return context
}

export function useOptionalListingFormGuard() {
  return useContext(ListingFormGuardContext)
}

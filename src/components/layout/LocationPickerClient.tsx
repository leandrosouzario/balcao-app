'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  fetchBrazilCitiesByState,
  fetchBrazilStates,
  type BrazilCity,
  type BrazilState,
} from '@/lib/brazil-locations'
import {
  DEFAULT_LOCATION,
  formatLocationLabel,
  readStoredLocation,
  writeStoredLocation,
} from '@/lib/location'

type LocationPickerClientProps = {
  returnTo?: string
}

export function LocationPickerClient({
  returnTo = '/',
}: LocationPickerClientProps) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [states, setStates] = useState<BrazilState[]>([])
  const [cities, setCities] = useState<BrazilCity[]>([])
  const [loadingStates, setLoadingStates] = useState(true)
  const [loadingCities, setLoadingCities] = useState(false)
  const [loadError, setLoadError] = useState('')

  const [stateCode, setStateCode] = useState('')
  const [cityIbgeCode, setCityIbgeCode] = useState<number | null>(null)
  const [cityName, setCityName] = useState('')

  useEffect(() => {
    const stored = readStoredLocation()
    setStateCode(stored.state_code)
    setCityIbgeCode(stored.city_ibge_code)
    setCityName(stored.city_name)
  }, [])

  useEffect(() => {
    let isMounted = true

    async function loadStates() {
      setLoadingStates(true)
      setLoadError('')

      try {
        const data = await fetchBrazilStates(supabase)
        if (isMounted) setStates(data)
      } catch {
        if (isMounted) {
          setLoadError('Não foi possível carregar as UFs.')
        }
      } finally {
        if (isMounted) setLoadingStates(false)
      }
    }

    loadStates()

    return () => {
      isMounted = false
    }
  }, [supabase])

  useEffect(() => {
    if (!stateCode) {
      setCities([])
      return
    }

    let isMounted = true

    async function loadCities() {
      setLoadingCities(true)
      setLoadError('')

      try {
        const data = await fetchBrazilCitiesByState(supabase, stateCode)
        if (isMounted) setCities(data)
      } catch {
        if (isMounted) {
          setLoadError('Não foi possível carregar as cidades desta UF.')
        }
      } finally {
        if (isMounted) setLoadingCities(false)
      }
    }

    loadCities()

    return () => {
      isMounted = false
    }
  }, [stateCode, supabase])

  function navigateBack() {
    router.push(returnTo)
  }

  function persistLocation(
    state: string,
    ibgeCode: number | null,
    city: string
  ) {
    const label = formatLocationLabel(city, state)
    writeStoredLocation({
      label,
      state_code: state,
      city_ibge_code: ibgeCode,
      city_name: city,
    })
    window.dispatchEvent(new Event('bc-location-updated'))
  }

  function handleConfirm() {
    persistLocation(stateCode, cityIbgeCode, cityName)
    navigateBack()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-fg">Localização</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Escolha onde você quer ver anúncios.
        </p>
      </div>

      {loadError ? (
        <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-200 ring-1 ring-amber-500/20">
          {loadError}
        </p>
      ) : null}

      <div className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-fg-muted">Estado</span>
          <select
            value={stateCode}
            onChange={(event) => {
              setStateCode(event.target.value)
              setCityIbgeCode(null)
              setCityName('')
            }}
            disabled={loadingStates}
            className="h-11 w-full rounded-xl bg-surface-raised px-3 text-sm text-fg ring-1 ring-surface-border focus:outline-none focus:ring-accent"
          >
            <option value="">
              {loadingStates ? 'Carregando UFs...' : 'Brasil (todo o país)'}
            </option>
            {states.map((state) => (
              <option key={state.code} value={state.code}>
                {state.name} ({state.code})
              </option>
            ))}
          </select>
        </label>

        {stateCode ? (
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-fg-muted">Cidade</span>
            <select
              value={cityIbgeCode ?? ''}
              onChange={(event) => {
                const nextValue = event.target.value
                if (!nextValue) {
                  setCityIbgeCode(null)
                  setCityName('')
                  return
                }
                const ibgeCode = Number(nextValue)
                const selected = cities.find((city) => city.ibge_code === ibgeCode)
                setCityIbgeCode(ibgeCode)
                setCityName(selected?.name ?? '')
              }}
              disabled={loadingCities}
              className="h-11 w-full rounded-xl bg-surface-raised px-3 text-sm text-fg ring-1 ring-surface-border focus:outline-none focus:ring-accent"
            >
              <option value="">
                {loadingCities ? 'Carregando cidades...' : 'Todas as cidades'}
              </option>
              {cities.map((city) => (
                <option key={city.ibge_code} value={city.ibge_code}>
                  {city.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            writeStoredLocation(DEFAULT_LOCATION)
            window.dispatchEvent(new Event('bc-location-updated'))
            navigateBack()
          }}
          className="h-11 flex-1 rounded-xl bg-surface-raised text-sm font-medium text-fg-muted ring-1 ring-surface-border"
        >
          Usar Brasil
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="h-11 flex-1 rounded-xl bg-accent text-sm font-semibold text-white"
        >
          Confirmar
        </button>
      </div>
    </div>
  )
}

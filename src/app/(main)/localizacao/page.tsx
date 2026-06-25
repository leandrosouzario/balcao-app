import { PublicShell } from '@/components/layout/PublicShell'
import { LocationPickerClient } from '@/components/layout/LocationPickerClient'
import { parseInternalPath } from '@/features/listings/search-params'

type LocalizacaoPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function LocalizacaoPage({
  searchParams,
}: LocalizacaoPageProps) {
  const params = await searchParams
  const returnTo =
    parseInternalPath(
      typeof params.returnTo === 'string' ? params.returnTo : undefined
    ) ?? '/'

  return (
    <PublicShell>
      <LocationPickerClient returnTo={returnTo} />
    </PublicShell>
  )
}

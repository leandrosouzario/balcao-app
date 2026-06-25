/** ID padrão da organização "Comunidade Aberta" (MVP). */
export const DEFAULT_ORGANIZATION_ID =
  '00000000-0000-0000-0000-000000000000'

export const LISTING_IMAGES_BUCKET = 'bc-listing-images'

export const MAX_LISTING_IMAGES = 8

export const LISTING_CATEGORIES = [
  { id: 'eletronicos', label: 'Eletrônicos' },
  { id: 'moveis', label: 'Móveis' },
  { id: 'veiculos', label: 'Veículos' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'outros', label: 'Outros' },
] as const

export type ListingCategoryId = (typeof LISTING_CATEGORIES)[number]['id']

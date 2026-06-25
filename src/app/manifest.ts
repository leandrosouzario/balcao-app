import type { MetadataRoute } from 'next'
import { PWA_MANIFEST_ICONS } from '@/lib/pwa-icons'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: 'balcao-app',
    name: 'Balcão Corporativo',
    short_name: 'Balcão',
    description:
      'Marketplace corporativo para compra e venda entre colegas de trabalho.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#fafafa',
    theme_color: '#fafafa',
    lang: 'pt-BR',
    categories: ['shopping', 'business'],
    icons: PWA_MANIFEST_ICONS.map((icon) => ({ ...icon })),
  }
}

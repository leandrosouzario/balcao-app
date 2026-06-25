import type { Metadata, Viewport } from 'next'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { getServerThemePreference } from '@/lib/theme-server'
import { themeInitScript } from '@/lib/theme'
import { PWA_APPLE_TOUCH_ICON } from '@/lib/pwa-icons'
import './globals.css'

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://balcao.leandrosouza.info'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Balcão Corporativo',
    template: '%s · Balcão Corporativo',
  },
  description:
    'Marketplace corporativo para compra e venda entre colegas de trabalho.',
  applicationName: 'Balcão Corporativo',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Balcão',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: siteUrl,
    siteName: 'Balcão Corporativo',
    title: 'Balcão Corporativo',
    description:
      'Marketplace corporativo para compra e venda entre colegas de trabalho.',
  },
  icons: {
    icon: [{ url: '/icons/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: PWA_APPLE_TOUCH_ICON, sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0b' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const theme = await getServerThemePreference()

  return (
    <html
      lang="pt-BR"
      className={theme === 'dark' ? 'dark' : undefined}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="apple-touch-icon"
          href={PWA_APPLE_TOUCH_ICON}
          sizes="180x180"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh bg-surface text-fg antialiased">
        <ThemeProvider initialTheme={theme}>{children}</ThemeProvider>
      </body>
    </html>
  )
}

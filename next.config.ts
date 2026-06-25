import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Até 8 imagens × 5 MB (+ metadados do formulário)
      bodySizeLimit: '45mb',
    },
  },
  async headers() {
    return [
      {
        source: '/icons/:path*.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, must-revalidate',
          },
        ],
      },
      {
        source: '/apple-touch-icon.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, must-revalidate',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/apple-touch-icon.png',
        destination: '/icons/apple-touch-icon-180.png?v=3',
        permanent: false,
      },
    ]
  },
}

export default nextConfig

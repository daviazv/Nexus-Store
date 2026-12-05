/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: '/catalog/all-products', destination: '/products' },
      { source: '/catalog/all-categories', destination: '/categories' },
      { source: '/catalog/category/:slug', destination: '/products?category=:slug' },
      { source: '/dashboard/profile', destination: '/account' },
      { source: '/dashboard/purchases', destination: '/account' },
    ]
  },
  images: {
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // Server Actions estão habilitados por padrão no Next.js 14+
}

module.exports = nextConfig

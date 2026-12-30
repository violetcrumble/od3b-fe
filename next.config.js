/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    loader: 'custom',
    loaderFile: './image-loader.js',
    // Largest rendered image on the site is ~500 CSS px (recipe sidebar), so
    // 2x retina tops out around 1080. The defaults go to 3840, generating
    // Cloudinary derivatives nobody downloads.
    deviceSizes: [640, 750, 828, 1080, 1200],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'm.media-amazon.com',
        port: '',
        pathname: '/images/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/onedrinkthreebars/image/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:file((?!_next/).*\\.(?:svg|jpg|jpeg|png|gif|webp|ico))',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
      {
        source: '/:path*',
        headers: [
          // next dev serves one of its own manifests as JSON, which nosniff blocks
          ...(process.env.NODE_ENV === 'production' ? [{ key: 'X-Content-Type-Options', value: 'nosniff' }] : []),
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
  async rewrites() {
    return [{ source: '/bar/:handle', destination: '/bar/shared' }];
  },
  async redirects() {
    return [
      // There's no separate contact page; the email lives on About.
      { source: '/contact', destination: '/about#contact', permanent: true },
      { source: '/my-bar', destination: '/account/my-bar', permanent: true },
      { source: '/account/bar', destination: '/account/my-bar', permanent: true },
      { source: '/shop', destination: '/home-bar-supplies', permanent: true },
      { source: '/recipes', destination: '/cocktail-recipes', permanent: true },
      { source: '/search', destination: '/cocktail-recipes', permanent: false },
      { source: '/guides', destination: '/blog', permanent: false },
      { source: '/glossary', destination: '/glossary/functional-beverages', permanent: false },
      { source: '/discounts', destination: '/home-bar-supplies#partners', permanent: true },
      { source: '/home-bar-supplies/filming-equipment', destination: '/home-bar-supplies', permanent: true },
      {
        source: '/cocktail-recipes/:spirit(vodka|gin|rum|tequila|whiskey|mezcal)',
        destination: '/cocktail-recipes/category/:spirit',
        permanent: true,
      },
      { source: '/cocktail-recipes/cachaca', destination: '/cocktail-recipes/category/cacha%C3%A7a', permanent: true },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'onedrinkthreebars.com',
          },
        ],
        destination: 'https://www.cocktailunderground.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.onedrinkthreebars.com',
          },
        ],
        destination: 'https://www.cocktailunderground.com/:path*',
        permanent: true,
      },
      {
        source: '/en/:path*',
        destination: '/:path*',
        permanent: true,
      },
      {
        source: '/blog/crescent-9-thc-seltzer',
        destination: '/thc-drinks/reviews/crescent-9-thc-seltzer',
        permanent: true,
      },
      {
        source: '/blog/willies-remedy-review',
        destination: '/thc-drinks/reviews/willies-remedy-review',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Kitsu/MAL already serve pre-sized variants (tiny/small/medium/large) from
    // their CDN, so Next's on-demand optimizer just adds a download+resize hop
    // and latency. Serve the CDN images directly for much faster loads.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.kitsu.app',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media.kitsu.io',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's4.anilist.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  reactStrictMode: true,
  // The logo is on every page, so browsers keep it for a day.
  headers: async () => [
    { source: '/icon.svg', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] },
  ],
  experimental: {
    // Pages visited in the last few minutes open again without asking the server.
    staleTimes: { dynamic: 180, static: 300 },
  },
  // Material Symbols are imported as .svg files and compiled to React components.
  turbopack: {
    rules: {
      '*.svg': {
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              icon: true,
              svgProps: { fill: 'currentColor', 'aria-hidden': 'true' },
            },
          },
        ],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;

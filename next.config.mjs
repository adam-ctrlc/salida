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
        hostname: 'cdn.myanimelist.net',
        port: '',
        pathname: '/**',
      },
    ],
  },
  reactStrictMode: true,
  // Removed swcMinify and experimental.appDir as they're unrecognized
  // Ensure proper handling of API routes and dynamic paths
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ];
  },
};

export default nextConfig;

const largo = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }];

/** @type {import('next').NextConfig} */
export default {
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 90] },
  poweredByHeader: false,
  headers: async () => ['/video/:f*', '/renders/:f*', '/img/:f*'].map((source) => ({ source, headers: largo })),
};

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Rola Constructora', short_name: 'Rola', lang: 'es-AR', start_url: '/', display: 'browser',
    background_color: '#0b1d3a', theme_color: '#0b1d3a',
    icons: [192, 512].map((n) => ({ src: `/icono-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
  };
}

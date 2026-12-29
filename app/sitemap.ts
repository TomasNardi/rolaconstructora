import type { MetadataRoute } from 'next';
import { obrasConFoto as obras, sitio } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/obras', '/nosotros', '/contacto', ...obras.map((o) => `/obras/${o.slug}`)].map((r) => ({ url: sitio + r }));
}

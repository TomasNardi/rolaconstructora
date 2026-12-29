import type { Metadata } from 'next';
import Interior from '@/components/Interior';
import Obras from '@/components/Obras';

export const metadata: Metadata = { title: 'Obras', description: 'Centros médicos, oficinas y viviendas construidos por Rola en Argentina.', alternates: { canonical: '/obras' } };

export default function Pagina() {
  return <Interior><Obras pagina /></Interior>;
}

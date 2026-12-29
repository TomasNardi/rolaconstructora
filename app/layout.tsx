import Movimiento from '@/components/Movimiento';
import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import { sitio } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(sitio),
  title: { default: 'Rola Constructora | Centros médicos, oficinas y viviendas', template: '%s | Rola Constructora' },
  description: 'Construimos centros médicos, oficinas y viviendas. Del proyecto a la entrega, en Buenos Aires y Comodoro Rivadavia.',
  openGraph: { type: 'website', locale: 'es_AR', siteName: 'Rola Constructora' },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#0b1d3a' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" data-scroll-behavior="smooth">
      <body><a className="saltar" href="#contenido">Ir al contenido</a><Movimiento />{children}</body>
    </html>
  );
}

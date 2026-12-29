import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Cifras from '@/components/Cifras';
import Compromisos from '@/components/Compromisos';
import Hero from '@/components/Hero';
import Nav from '@/components/Nav';
import Recorrido from '@/components/Recorrido';
import Rubros from '@/components/Rubros';
import Pie from '@/components/Pie';
import { PORTADA } from '@/lib/site';

const HeroModelo = dynamic(() => import('@/components/HeroModelo'));

export default function Home() {
  return (
    <>
      {PORTADA === 'video' ? <><Nav sobreVideo /><Hero /></> : <HeroModelo />}
      <main id="contenido">
        <Cifras />
        <Rubros />
        <Recorrido />
        <section id="equipo" className="ancho dos equipo">
          <div className="equipo-foto" data-ap="">
            <Image src="/img/obras/equipo.jpg" width={1589} height={895} sizes="(max-width: 900px) 100vw, 55vw" alt="Tres trabajadores de Rola con casco amarillo revisan un plano en la obra" />
          </div>
          <div data-ap="">
            <h2>Tu obra, a tiempo y dentro del presupuesto</h2>
            <Compromisos />
          </div>
        </section>
        <section className="puertas" aria-label="Contacto">
          <Link href="/contacto" data-ap=""><h2>Quiero construir</h2><p>Contanos tu proyecto.</p><span className="flecha" aria-hidden="true">→</span></Link>
          <Link href="/contacto?motivo=proveedor" data-ap=""><h2>Soy proveedor</h2><p>Presentanos tu empresa.</p><span className="flecha" aria-hidden="true">→</span></Link>
        </section>
      </main>
      <Pie visita />
    </>
  );
}

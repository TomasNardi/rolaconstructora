import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Cifras from '@/components/Cifras';
import Compromisos from '@/components/Compromisos';
import Hero from '@/components/Hero';
import Nav from '@/components/Nav';
import ObraViva from '@/components/ObraViva';
import Recorrido from '@/components/Recorrido';
import Rubros from '@/components/Rubros';
import Pie from '@/components/Pie';
import { obras, PORTADA } from '@/lib/site';

const HeroModelo = dynamic(() => import('@/components/HeroModelo'));

/** Primera obra con película 3D: se arma con el scroll en la home. */
const viva = obras.find((o) => o.pelicula);

export default function Home() {
  return (
    <>
      {PORTADA === 'video' ? <><Nav sobreVideo /><Hero /></> : <HeroModelo />}
      <main id="contenido">
        <Cifras />
        {viva?.pelicula && (
          <ObraViva archivo={viva.pelicula} datos={viva.tecnicos} encabezado={<><h2>{viva.nombre}</h2><p>{viva.lugar}</p></>} accion={<Link className="boton" href={`/obras/${viva.slug}`}>Ver la obra</Link>} alt={`Recreación 3D de ${viva.nombre} terminado, de noche`}>
            <h3 className="titulo">{viva.nombre}</h3>
            <p>{viva.lugar}</p>
          </ObraViva>
        )}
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

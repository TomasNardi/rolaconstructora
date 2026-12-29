import type { Metadata } from 'next';
import Image from 'next/image';
import Cifras from '@/components/Cifras';
import Compromisos from '@/components/Compromisos';
import Interior from '@/components/Interior';
import { datos } from '@/lib/site';

export const metadata: Metadata = { title: 'Nosotros', description: 'Constructora argentina de centros médicos, oficinas y viviendas.', alternates: { canonical: '/nosotros' } };

export default function Pagina() {
  const visibles = datos.filter((d) => d.valor);
  return (
    <Interior>
      <div className="ancho nosotros">
        <h1 className="titulo">Una constructora argentina de salud, oficinas y viviendas</h1>
        <Image src="/img/obras/equipo.jpg" width={1589} height={895} sizes="(max-width: 1440px) 100vw, 1312px" loading="eager" fetchPriority="high" alt="Tres trabajadores de Rola con casco amarillo revisan un plano en la obra" />
        <Cifras />
        <div className="dos" data-ap="">
          <h2>Tu obra, a tiempo y dentro del presupuesto</h2>
          <div className="prosa">
            <Compromisos />
            {visibles.length > 0 && <dl className="ficha">{visibles.map((d) => <div key={d.rotulo}><dt>{d.rotulo}</dt><dd>{d.valor}</dd></div>)}</dl>}
          </div>
        </div>
      </div>
    </Interior>
  );
}

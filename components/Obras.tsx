'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { obras, obrasConFoto, rubros, type Rubro } from '@/lib/site';

export default function Obras({ pagina = false }: { pagina?: boolean }) {
  const [rubro, setRubro] = useState<Rubro>('Todas');
  // Los paneles de la home llegan con ?rubro=
  useEffect(() => {
    const r = new URLSearchParams(location.search).get('rubro') as Rubro | null;
    if (r && rubros.includes(r)) setRubro(r);
  }, []);

  const entra = (o: { rubro: string }) => rubro === 'Todas' || o.rubro === rubro;
  const lista = obrasConFoto.filter(entra);
  const resto = obras.filter((o) => !o.foto && entra(o));
  const Titulo = pagina ? 'h1' : 'h2';
  const Nombre = pagina ? 'h2' : 'h3';
  return (
    <section className="obras">
      <div className="ancho">
        <div className="obras-cabeza">
          <Titulo className="titulo">Nuestras obras</Titulo>
          <div className="filtros" role="group" aria-label="Filtrar por rubro">
            {rubros.map((r) => <button key={r} type="button" aria-pressed={r === rubro} onClick={() => setRubro(r)}>{r}</button>)}
          </div>
        </div>
        <div className={rubro === 'Todas' ? 'grilla destacada' : 'grilla'}>
          {lista.map((o, i) => (
            <article key={o.slug} data-ap="">
              <Link href={`/obras/${o.slug}`}>
                <div className="foto"><Image src={o.foto} alt={o.alt} fill sizes={rubro === 'Todas' && i === 0 ? '(max-width: 900px) 100vw, 62vw' : '(max-width: 900px) 100vw, 31vw'} loading={pagina && i === 0 ? 'eager' : 'lazy'} /></div>
                <Nombre className="obra-nombre">{o.nombre}</Nombre>
              </Link>
              <p>{o.tipo}, {o.lugar}</p>
            </article>
          ))}
        </div>
        {resto.length > 0 && (
          <ul className="listado">
            {resto.map((o) => <li key={o.slug}><Nombre className="obra-nombre">{o.nombre}</Nombre><span>{o.tipo}{o.superficie && `, ${o.superficie}`}</span><span>{o.lugar}</span></li>)}
          </ul>
        )}
        {!pagina && <Link className="mas" href="/obras">Ver todas las obras</Link>}
      </div>
    </section>
  );
}

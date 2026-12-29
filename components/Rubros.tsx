import Image from 'next/image';
import Link from 'next/link';
import { obras, paneles } from '@/lib/site';
import Contar from './Contar';

/** Qué construye Rola: un panel por rubro, con la cantidad de obras contada del listado. */
export default function Rubros() {
  return (
    <section className="rubros">
      <div className="ancho">
        <h2 data-ap="">Qué construimos</h2>
        <div className="paneles">
          {paneles.map((p) => (
            <Link key={p.rubro} href={`/obras?rubro=${p.rubro}`} data-ap="">
              <Image src={p.foto} alt="" fill sizes="(max-width: 900px) 100vw, 45vw" />
              <span className="panel-texto">
                <strong>{p.rubro}</strong>
                <span>{p.texto}</span>
                <b><Contar valor={obras.filter((o) => o.rubro === p.rubro).length} /> obras</b>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

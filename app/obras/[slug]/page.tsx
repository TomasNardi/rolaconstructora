import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Interior from '@/components/Interior';
import ObraViva from '@/components/ObraViva';
import { obrasConFoto as obras } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => obras.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const o = obras.find((x) => x.slug === slug);
  return o ? { title: o.nombre, description: `${o.nombre}: ${o.tipo.toLowerCase()} en ${o.lugar}, construido por Rola.`, alternates: { canonical: `/obras/${slug}` }, openGraph: { images: [o.foto] } } : {};
}

export default async function Pagina({ params }: Props) {
  const { slug } = await params;
  const i = obras.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const o = obras[i], otra = obras[(i + 1) % obras.length];
  const ficha = [['Tipo', o.tipo], ['Lugar', o.lugar], ['Superficie', o.superficie], ['Plazo', o.plazo], ['Cliente', o.cliente], ['Alcance', o.alcance], ...(o.tecnicos ?? []).map((t) => [t.rotulo, t.valor])].filter((f) => f[1]);
  return (
    <Interior sobreVideo={!!o.pelicula}>
      {o.pelicula && (
        <ObraViva archivo={o.pelicula} datos={o.tecnicos} alt={`Recreación 3D de ${o.nombre} terminado, de noche`}>
          <h1 className="titulo">{o.nombre}</h1>
          <p>{o.tipo}, {o.lugar}</p>
        </ObraViva>
      )}
      <article className="ancho obra" id="ficha">
        <Link className="volver" href="/obras">Todas las obras</Link>
        {!o.pelicula && <h1 className="titulo">{o.nombre}</h1>}
        <div className="obra-foto"><Image src={o.foto} alt={o.alt} fill sizes="(max-width: 1440px) 100vw, 1312px" loading={o.pelicula ? 'lazy' : 'eager'} fetchPriority={o.pelicula ? 'auto' : 'high'} /></div>
        <dl className="ficha">{ficha.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {o.galeria.length > 0 && (
          <div className="galeria">
            {o.galeria.map((g) => (
              <figure key={g.src}>
                <div className="foto"><Image src={g.src} alt={g.alt} fill sizes="(max-width: 900px) 100vw, 31vw" /></div>
                {g.pie && <figcaption>{g.pie}</figcaption>}
              </figure>
            ))}
          </div>
        )}
        <Link className="siguiente" href={`/obras/${otra.slug}`}><span>Siguiente obra</span>{otra.nombre}</Link>
      </article>
    </Interior>
  );
}

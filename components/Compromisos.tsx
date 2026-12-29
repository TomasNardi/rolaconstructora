import { compromisos } from '@/lib/site';

export default function Compromisos() {
  return <dl className="compromisos">{compromisos.map((c) => <div key={c.titulo}><dt>{c.titulo}</dt><dd>{c.texto}</dd></div>)}</dl>;
}

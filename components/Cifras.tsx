import { cifras } from '@/lib/site';
import Contar from './Contar';

export default function Cifras() {
  return (
    <section className="ancho cifras" aria-label="Rola en números">
      <ul>
        {cifras.map((c) => <li key={c.texto}><strong>{c.mas && '+'}<Contar valor={c.valor} /></strong><span>{c.texto}</span></li>)}
      </ul>
    </section>
  );
}

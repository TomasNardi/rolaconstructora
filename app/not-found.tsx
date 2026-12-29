import Link from 'next/link';
import Interior from '@/components/Interior';

export default function NoEncontrada() {
  return (
    <Interior cierre={false}>
      <div className="ancho perdida">
        <h1 className="titulo">Acá todavía no construimos nada</h1>
        <p className="bajada">La página que buscás no existe o cambió de dirección.</p>
        <Link className="boton" href="/">Volver al inicio</Link>
      </div>
    </Interior>
  );
}

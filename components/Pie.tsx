import Link from 'next/link';
import { contacto, enlaces } from '@/lib/site';
import Firma from './Firma';
import Logo from './Logo';

export default function Pie({ cierre = true, visita = false }: { cierre?: boolean; /** En la home, que ya invita a escribir, el cierre muestra cómo llamar y llegar. */ visita?: boolean }) {
  return (
    <footer>
      <div className="ancho">
        {cierre && (
          <div className="dos cierre" data-ap="">
            <div>
              <h2>{visita ? 'Hablemos de tu obra' : '¿Qué querés construir?'}</h2>
              {visita ? <a className="boton" href={contacto.telefonoLink}>Llamar ahora</a> : <Link className="boton" href="/contacto">Escribinos</Link>}
            </div>
            <address>
              <a href={contacto.telefonoLink}>{contacto.telefono}</a>
              {contacto.direccion.map((l) => <span key={l}>{l}</span>)}
              <a className="mapa" href={contacto.mapa} target="_blank" rel="noreferrer">Cómo llegar</a>
            </address>
          </div>
        )}
        <div className="pie-marca" data-ap=""><Logo ancho={420} titulo="Rola, construir es crecer" lema /></div>
        <div className="pie">
          <div className="pie-enlaces">{enlaces.map((e) => <Link key={e.href} href={e.href}>{e.texto}</Link>)}<Link href="/contacto?motivo=proveedor">Proveedores</Link></div>
          <span>© {new Date().getFullYear()} Rola Constructora</span>
          <Firma />
        </div>
      </div>
    </footer>
  );
}

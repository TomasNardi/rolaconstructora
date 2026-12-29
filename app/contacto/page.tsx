import type { Metadata } from 'next';
import Formulario from '@/components/Formulario';
import Interior from '@/components/Interior';
import { contacto } from '@/lib/site';

export const metadata: Metadata = { title: 'Contacto', description: 'Contanos qué querés construir.', alternates: { canonical: '/contacto' } };

export default function Pagina() {
  return (
    <Interior cierre={false}>
      <div className="ancho dos contacto">
        <div>
          <h1 className="titulo">Contanos tu proyecto</h1>
          <address>
            <a href={contacto.telefonoLink}>{contacto.telefono}</a>
            {contacto.direccion.map((l) => <span key={l}>{l}</span>)}
          </address>
        </div>
        <Formulario />
      </div>
    </Interior>
  );
}

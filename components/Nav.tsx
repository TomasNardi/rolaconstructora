'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { contacto, enlaces } from '@/lib/site';
import Logo from './Logo';

const [obras, nosotros, escribir] = enlaces;
const pisos: { href: string; texto: string; solo?: string }[] = [
  obras, nosotros,
  { href: '/contacto?motivo=proveedor', texto: 'Proveedores', solo: 'solo-celu' },
  { ...escribir, solo: 'solo-pc' },
];

/** Barra fija. Con `sobreVideo` arranca transparente y toma color apenas se baja. */
export default function Nav({ sobreVideo = false }: { sobreVideo?: boolean }) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [bajo, setBajo] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => { setAbierto(false); }, [ruta]);

  // Con el menú abierto la página de atrás no se mueve ni recibe foco
  useEffect(() => {
    if (!abierto) return;
    const raiz = document.documentElement;
    const resto = [...document.querySelectorAll<HTMLElement>('body > :not(.barra):not(script)')];
    const grande = matchMedia('(min-width: 901px)');
    const cerrar = () => setAbierto(false);
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { cerrar(); boton.current?.focus(); } };
    raiz.classList.add('menu-abierto');
    for (const el of resto) el.inert = true;
    addEventListener('keydown', tecla);
    grande.addEventListener('change', cerrar);
    return () => {
      raiz.classList.remove('menu-abierto');
      for (const el of resto) el.inert = false;
      removeEventListener('keydown', tecla);
      grande.removeEventListener('change', cerrar);
    };
  }, [abierto]);

  useEffect(() => {
    if (!sobreVideo) return;
    const mirar = () => setBajo(scrollY > 24);
    mirar();
    addEventListener('scroll', mirar, { passive: true });
    return () => removeEventListener('scroll', mirar);
  }, [sobreVideo]);

  return (
    <div className={sobreVideo ? `barra sobre-video${bajo ? ' firme' : ''}` : 'barra firme'}>
    <nav className="ancho" aria-label="Principal">
      <Link className="marca" href="/" aria-label="Rola Constructora, inicio" onClick={() => setAbierto(false)}>
        <Logo ancho={148} />
      </Link>
      <button ref={boton} type="button" className="menu-boton" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={abierto} aria-controls="menu" onClick={() => setAbierto(!abierto)}>
        <span /><span />
      </button>
      {/* En celular el menú es un edificio: cada sección es un piso, el logo va en la azotea y el contacto en planta baja */}
      <div id="menu" className={abierto ? 'menu abierto' : 'menu'}>
        <div className="azotea" aria-hidden="true"><Logo ancho={190} /></div>
        <div className="menu-enlaces">
          {pisos.map(({ href, texto, solo }) => (
            <Link key={href} href={href} className={solo} aria-current={ruta.startsWith(href) ? 'page' : undefined} onClick={() => setAbierto(false)}>
              {texto}
              <span className="ventanas" aria-hidden="true"><i /><i /><i /><i /></span>
            </Link>
          ))}
        </div>
        <div className="planta-baja">
          <a className="boton borde" href={contacto.telefonoLink}>Llamar</a>
          <Link className="boton" href="/contacto" onClick={() => setAbierto(false)}>Escribinos</Link>
        </div>
      </div>
    </nav>
    </div>
  );
}

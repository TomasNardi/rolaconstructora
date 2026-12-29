'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { obras, destacadas } from '@/lib/site';

/** Obras de la home. En pantallas grandes avanza sola hasta que alguien elige una; en celular cada obra lleva su foto. */
export default function Recorrido() {
  const raiz = useRef<HTMLElement>(null);
  const [activa, setActiva] = useState(0);
  const [sola, setSola] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce), (max-width: 900px)').matches) return;
    const io = new IntersectionObserver(([e]) => setSola(e.isIntersecting), { threshold: 0.3 });
    io.observe(raiz.current!);
    // Apenas la persona toca la lista, el avance automático se termina
    const lista = raiz.current!.querySelector('ul')!;
    const cortar = () => { io.disconnect(); setSola(false); };
    lista.addEventListener('pointerover', cortar, { once: true });
    lista.addEventListener('focusin', cortar, { once: true });
    return () => { io.disconnect(); lista.removeEventListener('pointerover', cortar); lista.removeEventListener('focusin', cortar); };
  }, []);

  return (
    <section className={sola ? 'recorrido sola' : 'recorrido'} ref={raiz}>
      <div className="recorrido-texto">
        <h2 data-ap="">Nuestras obras</h2>
        <ul>
          {destacadas.map((o, i) => (
            <li key={o.slug} className={i === activa ? 'activa' : ''} onPointerEnter={() => setActiva(i)} onFocus={() => setActiva(i)}
              onAnimationEnd={(e) => { if (e.animationName === 'avanzar') setActiva((i + 1) % destacadas.length); }}>
              <Link href={`/obras/${o.slug}`}>
                <span className="recorrido-foto"><Image src={o.fotoHome ?? o.foto} alt={o.alt} fill quality={90} sizes="(max-width: 900px) 100vw, 55vw" /></span>
                <span className="recorrido-nombre">{o.nombre}</span>
                <span className="recorrido-dato">{o.tipo}, {o.lugar}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="boton" href="/obras">Ver las {obras.length} obras</Link>
      </div>
    </section>
  );
}

'use client';

import { useEffect, useRef } from 'react';

const formato = new Intl.NumberFormat('es-AR', { useGrouping: 'always' } as Intl.NumberFormatOptions);
const DURACION = 2000;

/** Número que cuenta desde cero al entrar en pantalla. El valor final ya viene en el HTML y es el que leen los lectores de pantalla. */
export default function Contar({ valor }: { valor: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pintar = (avance: number) => { el.textContent = formato.format(Math.round(valor * avance)); };
    let cuadro = 0;
    pintar(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const inicio = performance.now();
      const paso = (ahora: number) => {
        const t = Math.min(1, Math.max(0, (ahora - inicio) / DURACION));
        pintar(1 - (1 - t) ** 4);
        if (t < 1) cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(cuadro); pintar(1); };
  }, [valor]);

  return (
    <>
      <span className="oculto">{formato.format(valor)}</span>
      <span aria-hidden="true" ref={ref} data-valor={valor}>{formato.format(valor)}</span>
    </>
  );
}

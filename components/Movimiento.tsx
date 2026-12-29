'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Revela los elementos con data-ap al llegar a ellos. Sin JavaScript o con movimiento reducido se ven directamente. */
export default function Movimiento() {
  const ruta = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.remove('espera'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    const todos = [...document.querySelectorAll<HTMLElement>('[data-ap]')];
    for (const el of todos) if (el.getBoundingClientRect().top > innerHeight * 0.9) { el.classList.add('espera'); io.observe(el); }
    return () => { io.disconnect(); for (const el of todos) el.classList.remove('espera'); };
  }, [ruta]);
  return null;
}

'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Subir este número cada vez que cambia una película. */
const VERSION = 2;
const FPS = 30;
/** Scroll en el que la foto de noche deja lugar al terreno vacío, y tramo en el que se arma la obra. */
const FUNDE = [0.015, 0.075], ARMA = [0.06, 0.94];
/** Cuándo se lee cada etapa, sobre el avance de la película (0 a 1). */
const ETAPAS = [
  { nombre: 'Estructura', desde: 0.01, hasta: 0.21 },
  { nombre: 'Cerramiento', desde: 0.21, hasta: 0.47 },
  { nombre: 'Obra entregada', desde: 0.47, hasta: 0.68 },
];
const tramo = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/**
 * La obra se construye con el scroll. Abre con el edificio terminado de noche, vuelve al terreno vacío y lo arma.
 * Sin video, con ahorro de datos o con movimiento reducido queda la imagen de noche, sin alargar la página.
 */
export default function ObraViva({ archivo, alt, children }: { archivo: string; alt: string; children: ReactNode }) {
  const raiz = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const r = raiz.current!, v = video.current!;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (ahorro || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const noche = r.querySelector<HTMLElement>('.viva-noche')!, titulo = r.querySelector<HTMLElement>('.viva-titulo')!;
    const etapas = r.querySelector<HTMLElement>('.viva-etapas')!, items = [...etapas.querySelectorAll<HTMLElement>('li')];
    let vivo = true, listo = false, cuadro = 0, actual = -1, url = '';
    const corte = new AbortController();

    const pintar = () => {
      cuadro = 0;
      const largo = r.offsetHeight - innerHeight;
      if (!listo || largo <= 0) return;
      const meta = tramo(0, largo, -r.getBoundingClientRect().top);
      actual = actual < 0 ? meta : actual + (meta - actual) * 0.14;
      if (Math.abs(meta - actual) < 0.0004) actual = meta;

      const p = tramo(ARMA[0], ARMA[1], actual), funde = tramo(FUNDE[0], FUNDE[1], actual);
      noche.style.opacity = String(1 - funde);
      titulo.style.opacity = String(Math.max(1 - funde * 2, tramo(0.9, 0.97, p)));
      etapas.style.opacity = String(Math.min(funde, 1 - tramo(0.62, 0.68, p)));
      items.forEach((li, i) => {
        li.classList.toggle('ahora', p >= ETAPAS[i].desde && p < ETAPAS[i].hasta);
        li.style.setProperty('--avance', String(tramo(ETAPAS[i].desde, ETAPAS[i].hasta, p)));
      });
      const t = p * (v.duration - 1.5 / FPS) + 0.5 / FPS;
      if (!v.seeking && Math.abs(v.currentTime - t) > 0.4 / FPS) v.currentTime = t;
      if (actual !== meta || v.seeking || Math.abs(v.currentTime - t) > 0.6 / FPS) seguir();
    };
    const seguir = () => { if (!cuadro && vivo) cuadro = requestAnimationFrame(pintar); };

    (async () => {
      const f = matchMedia('(max-aspect-ratio: 4/5)').matches ? 'celu' : 'pc';
      try {
        const res = await fetch(`/video/${archivo}-${f}.mp4?v=${VERSION}`, { signal: corte.signal });
        if (!res.ok) return;
        url = URL.createObjectURL(await res.blob());
        if (!vivo) return URL.revokeObjectURL(url);
        v.addEventListener('loadeddata', () => {
          if (!vivo) return;
          listo = true;
          // Solo se alarga la página si todavía no bajaron: así nada salta mientras leen
          if (scrollY < innerHeight * 0.5) r.classList.add('activa');
          seguir();
        }, { once: true });
        v.src = url;
      } catch { /* sin video queda la imagen */ }
    })();
    addEventListener('scroll', seguir, { passive: true });
    addEventListener('resize', seguir);
    return () => {
      vivo = false; corte.abort(); cancelAnimationFrame(cuadro);
      removeEventListener('scroll', seguir); removeEventListener('resize', seguir);
      r.classList.remove('activa'); v.removeAttribute('src'); v.load();
      if (url) URL.revokeObjectURL(url);
    };
  }, [archivo]);

  return (
    <section className="viva" ref={raiz}>
      <div className="viva-fija">
        <video ref={video} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <picture className="viva-noche">
          <source media="(max-aspect-ratio: 4/5)" srcSet={`/renders/${archivo}-noche-celu.webp?v=${VERSION}`} />
          <img src={`/renders/${archivo}-noche-pc.webp?v=${VERSION}`} alt={alt} fetchPriority="high" />
        </picture>
        <ol className="viva-etapas" aria-hidden="true">{ETAPAS.map(({ nombre }) => <li key={nombre}>{nombre}</li>)}</ol>
        <div className="viva-titulo">{children}</div>
        <p className="viva-rotulo">Recreación 3D</p>
        <a className="viva-saltar" href="#ficha">Ir a las fotos</a>
      </div>
    </section>
  );
}

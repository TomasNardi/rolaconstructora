'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import type { Obra } from '@/lib/site';

/** Subir este número cada vez que cambia una película. */
const VERSION = 2;
const FPS = 30;
/** Scroll en el que la foto de noche deja lugar al terreno vacío, y tramo en el que se arma la obra. En la home arranca directo en el terreno. */
const PAGINA = { funde: [0.02, 0.12], arma: [0.1, 0.95] }, HOME = { funde: [-1, 0], arma: [0.02, 0.88] };
/** Cuánto tarda la película en alcanzar al scroll, en ms: más alto es más suave, más bajo es más directo. */
const SUAVE = 110;
/** Avance de la película (0 a 1) en el que entra cada dato, y tramo en el que pasan del costado a la franja de abajo. */
const ENTRA = 0.02, PASO = 0.05, SALEN = [0.41, 0.47], FRANJA = [0.43, 0.5];
const tramo = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/**
 * La obra se construye con el scroll. Abre con el edificio terminado de noche, vuelve al terreno vacío y lo arma.
 * Mientras se arma muestra los datos técnicos. Con `encabezado` va en la home: abre con ese título, y `children` aparece en la franja de abajo.
 * Sin video, con ahorro de datos o con movimiento reducido queda la imagen de noche, sin alargar la página.
 */
export default function ObraViva({ archivo, alt, datos = [], encabezado, accion, children }: { archivo: string; alt: string; datos?: Obra['tecnicos']; encabezado?: ReactNode; accion?: ReactNode; children: ReactNode }) {
  const raiz = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const enHome = !!encabezado;

  useEffect(() => {
    const r = raiz.current!, v = video.current!;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (ahorro || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { funde: FUNDE, arma: ARMA } = enHome ? HOME : PAGINA;
    const noche = r.querySelector<HTMLElement>('.viva-noche')!, titulo = r.querySelector<HTMLElement>('.viva-titulo')!;
    const panel = r.querySelector<HTMLElement>('.viva-datos')!, filas = [...panel.querySelectorAll<HTMLElement>('dl > div')];
    let vivo = true, listo = false, cuadro = 0, antes = 0, actual = enHome ? 0 : -1, plazo = 0, url = '';
    const corte = new AbortController();

    const pintar = (ahora: number) => {
      cuadro = 0;
      const dt = antes ? Math.min(64, ahora - antes) : 16;
      antes = ahora;
      const largo = r.offsetHeight - innerHeight;
      if (!listo || largo <= 0) return;
      const meta = tramo(0, largo, -r.getBoundingClientRect().top);
      actual = actual < 0 ? meta : actual + (meta - actual) * (1 - Math.exp(-dt / SUAVE));
      if (Math.abs(meta - actual) < 0.0004) actual = meta;

      const p = tramo(ARMA[0], ARMA[1], actual), funde = tramo(FUNDE[0], FUNDE[1], actual);
      noche.style.opacity = String(1 - funde);
      const cierre = Math.max(1 - funde * 2, tramo(FRANJA[0], FRANJA[1], p));
      titulo.style.opacity = String(cierre);
      titulo.style.visibility = cierre > 0 ? 'visible' : 'hidden';
      panel.style.opacity = String(Math.min(funde, 1 - tramo(SALEN[0], SALEN[1], p)));
      filas.forEach((fila, i) => fila.style.setProperty('--ver', String(tramo(ENTRA + i * PASO, ENTRA + i * PASO + 0.045, p))));
      const t = p * (v.duration - 1.5 / FPS) + 0.5 / FPS;
      if (!v.seeking && Math.abs(v.currentTime - t) > 0.4 / FPS) v.currentTime = t;
      if (actual !== meta || v.seeking || Math.abs(v.currentTime - t) > 0.6 / FPS) seguir(); else antes = 0;
    };
    const seguir = () => { if (!cuadro && vivo) cuadro = requestAnimationFrame(pintar); };

    /** Sin película queda la foto de noche, con la sección en su alto normal. */
    const rendirse = () => { if (vivo && enHome) { r.classList.remove('activa'); titulo.style.opacity = titulo.style.visibility = ''; } };
    const cargar = async () => {
      const f = matchMedia('(max-aspect-ratio: 4/5)').matches ? 'celu' : 'pc';
      try {
        const res = await fetch(`/video/${archivo}-${f}.mp4?v=${VERSION}`, { signal: corte.signal });
        if (!res.ok) return rendirse();
        url = URL.createObjectURL(await res.blob());
        if (!vivo) return URL.revokeObjectURL(url);
        v.addEventListener('loadeddata', () => {
          clearTimeout(plazo);
          if (!vivo) return;
          // Si ya se había rendido, solo vuelve a alargar la página cuando la sección todavía no se ve
          if (enHome && !r.classList.contains('activa')) { if (r.getBoundingClientRect().top < innerHeight) return; r.classList.add('activa'); }
          listo = true;
          // Solo se alarga la página si todavía no bajaron: así nada salta mientras leen
          if (enHome) r.classList.add('lista'); else if (scrollY < innerHeight * 0.5) r.classList.add('activa');
          seguir();
        }, { once: true });
        v.addEventListener('error', rendirse, { once: true });
        v.src = url;
        // iPhone no prepara los cuadros hasta que el video arranca: se le da play y se frena enseguida
        v.play().then(() => v.pause(), () => {});
        plazo = window.setTimeout(rendirse, 5000);
      } catch { rendirse(); }
    };
    // En la home el alto se reserva de entrada y la película baja recién cuando la persona se acerca
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); cargar(); } }, { rootMargin: '150% 0px' });
    if (enHome) { r.classList.add('activa'); titulo.style.visibility = 'hidden'; io.observe(r); } else cargar();
    addEventListener('scroll', seguir, { passive: true });
    addEventListener('resize', seguir);
    return () => {
      vivo = false; clearTimeout(plazo); io.disconnect(); corte.abort(); cancelAnimationFrame(cuadro);
      removeEventListener('scroll', seguir); removeEventListener('resize', seguir);
      r.classList.remove('activa', 'lista'); titulo.style.visibility = ''; v.removeAttribute('src'); v.load();
      if (url) URL.revokeObjectURL(url);
    };
  }, [archivo, enHome]);

  const lista = datos.map(({ valor, rotulo }) => <div key={rotulo}><dt>{rotulo}</dt><dd>{valor}</dd></div>);
  return (
    <section className={enHome ? 'viva en-home' : 'viva'} ref={raiz}>
      <div className="viva-fija">
        <video ref={video} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <picture className="viva-noche">
          <source media="(max-aspect-ratio: 4/5)" srcSet={`/renders/${archivo}-noche-celu.webp?v=${VERSION}`} />
          <img src={`/renders/${archivo}-noche-pc.webp?v=${VERSION}`} alt={alt} loading={enHome ? 'lazy' : 'eager'} fetchPriority={enHome ? 'auto' : 'high'} />
        </picture>
        {enHome && (
          <picture className="viva-inicio" aria-hidden="true">
            <source media="(max-aspect-ratio: 4/5)" srcSet={`/renders/${archivo}-inicio-celu.webp?v=${VERSION}`} />
            <img src={`/renders/${archivo}-inicio-pc.webp?v=${VERSION}`} alt="" loading="lazy" />
          </picture>
        )}
        <div className="viva-datos">
          {encabezado}
          {datos.length > 0 && <p className="viva-rubro">Datos técnicos del edificio</p>}
          <dl aria-hidden="true">{lista}</dl>
        </div>
        <div className="viva-titulo"><div>{children}</div>{lista.length > 0 && <dl>{lista}</dl>}{accion}</div>
        {!enHome && <a className="viva-saltar" href="#ficha">Ir a las fotos</a>}
      </div>
    </section>
  );
}

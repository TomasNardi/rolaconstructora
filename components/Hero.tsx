'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { VERSION_PORTADA } from '@/lib/site';
import Firma from './Firma';

const V = `?v=${VERSION_PORTADA}`;
const VERTICAL = '(max-aspect-ratio: 4/5)';
const AV1 = 'video/mp4; codecs="av01.0.12M.08"';
/** La obra se ve completa una vez por visita; al volver a la portada se entra con el edificio terminado. */
let yaVista = false;

type Capa = 'foto' | 'obra' | 'loop';

/** Elige la versión del video según la pantalla y lo que el equipo decodifica sin esfuerzo. */
async function version(vertical: boolean) {
  if (vertical) return 'celu';
  if (innerWidth * devicePixelRatio <= 1930) return 'pc';
  try {
    const i = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: AV1, width: 2560, height: 1440, bitrate: 9e6, framerate: 60 } });
    return i.supported && i.smooth && i.powerEfficient ? 'pc-2k' : 'pc';
  } catch { return 'pc'; }
}

export default function Hero() {
  const raiz = useRef<HTMLElement>(null);
  const obra = useRef<HTMLVideoElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const [capa, setCapa] = useState<Capa>('foto');
  const [final, setFinal] = useState(yaVista);

  useEffect(() => {
    const o = obra.current!, l = loop.current!;
    const vertical = matchMedia(VERTICAL);
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let vivo = true, visible = true, activo = yaVista ? l : o, espera = 0;

    // Si el equipo no deja arrancar solo (iPhone en ahorro de batería), queda la foto y se reintenta al primer toque
    const reintentar = () => cargar(l);
    const terminada = () => {
      if (!vivo) return;
      o.pause(); l.pause(); setFinal(true); setCapa('foto');
      addEventListener('touchend', reintentar, { once: true });
    };
    const correr = (v: HTMLVideoElement) => {
      activo = v;
      if (!visible) return;
      v.play().then(() => {
        if (!vivo) return;
        setCapa(v === l ? 'loop' : 'obra');
        if (v === l) { yaVista = true; setFinal(true); }
      }, (e) => { if (e?.name !== 'AbortError') terminada(); });
    };
    const cargar = async (primero: HTMLVideoElement) => {
      const f = await version(vertical.matches);
      if (!vivo) return;
      if (primero === o) { o.src = `/video/obra-${f}.mp4${V}`; o.addEventListener('canplaythrough', () => { l.src = `/video/loop-${f}.mp4${V}`; }, { once: true }); }
      else l.src = `/video/loop-${f}.mp4${V}`;
      correr(primero);
    };
    const alTerminar = () => { if (l.currentSrc || l.src) correr(l); else cargar(l); };
    const alGirar = () => { o.pause(); setFinal(true); setCapa('foto'); cargar(l); };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!activo.currentSrc) return;
      if (visible) correr(activo); else activo.pause();
    }, { threshold: 0.05 });

    if (quieto || ahorro) { setFinal(true); return () => { vivo = false; }; }

    o.addEventListener('ended', alTerminar);
    vertical.addEventListener('change', alGirar);
    io.observe(raiz.current!);
    // El video espera a que la página termine de cargar: el texto y la foto van primero
    const alCargar = () => { espera = window.setTimeout(() => cargar(yaVista ? l : o), 100); };
    if (document.readyState === 'complete') alCargar(); else addEventListener('load', alCargar, { once: true });

    return () => {
      vivo = false;
      clearTimeout(espera); io.disconnect();
      removeEventListener('load', alCargar); removeEventListener('touchend', reintentar); vertical.removeEventListener('change', alGirar); o.removeEventListener('ended', alTerminar);
      for (const v of [o, l]) { v.pause(); v.removeAttribute('src'); v.load(); }
    };
  }, []);

  const foto = final ? 'final' : 'inicio';
  return (
    <header className="hero" id="inicio" ref={raiz}>
      <div className="pelicula">
        <picture>
          {!final && <source media={`(prefers-reduced-motion: reduce) and ${VERTICAL}`} srcSet={`/renders/final-celu.webp${V}`} />}
          {!final && <source media="(prefers-reduced-motion: reduce)" srcSet={`/renders/final-pc.webp${V}`} />}
          <source media={VERTICAL} srcSet={`/renders/${foto}-celu.webp${V}`} />
          <img src={`/renders/${foto}-pc.webp${V}`} alt="Recreación del Sanatorio Nordelta, de la obra en construcción al edificio terminado" fetchPriority="high" />
        </picture>
        <video ref={obra} className={capa === 'obra' ? 'ver' : ''} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <video ref={loop} className={capa === 'loop' ? 'ver' : ''} muted playsInline loop preload="auto" aria-hidden="true" tabIndex={-1} />
      </div>
      <div className="velo" />
      <div className="ancho hero-capa">
        <div className="hero-texto">
          <h1>Del plano a la obra entregada.</h1>
          <p>Construimos centros médicos, oficinas y viviendas en Buenos Aires y Comodoro Rivadavia.</p>
          <div className="acciones">
            <Link className="boton" href="/contacto">Escribinos</Link>
            <Link className="boton borde" href="/obras">Ver obras</Link>
          </div>
        </div>
        <div className="hero-base">
          <Firma />
        </div>
      </div>
    </header>
  );
}

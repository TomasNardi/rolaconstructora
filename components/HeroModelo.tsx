'use client';

import Image from 'next/image';
import Logo from './Logo';
import { useEffect, useRef, useState } from 'react';
import type { SceneApi } from '@/lib/scene';
import { USAR_RENDERS, etapas } from '@/lib/site';

const enlaces = [['#obras', 'Obras'], ['#equipo', 'Cómo trabajamos'], ['#contacto', 'Contacto']];

/** Opacidad de cada render según el avance (0 a 1). La primera imagen queda siempre de fondo. */
function opacidad(i: number, p: number) {
  if (i === 0) return 1;
  const tramo = 1 / (etapas.length - 1);
  return Math.min(1, Math.max(0, (p - (i - 1) * tramo) / tramo));
}

export default function HeroModelo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rango = useRef<HTMLInputElement>(null);
  const api = useRef<SceneApi | null>(null);
  const [etapa, setEtapa] = useState(etapas.length - 1);
  const [avance, setAvance] = useState(1);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (USAR_RENDERS) return;
    let vivo = true;
    // three.js se descarga aparte para no demorar el texto de la portada
    import('@/lib/scene').then(({ mountScene }) => {
      if (!vivo || !canvas.current) return;
      api.current = mountScene(canvas.current, {
        onProgress(p) {
          if (rango.current) rango.current.value = String(p * 100);
          setEtapa(p <= 0.505 ? 0 : p < 0.9 ? 1 : 2);
        },
      });
    });
    return () => { vivo = false; api.current?.dispose(); api.current = null; };
  }, []);

  function mover(v: number) {
    if (!USAR_RENDERS) return api.current?.set(v);
    setAvance(v);
    setEtapa(Math.round(v * (etapas.length - 1)));
  }
  function ir(i: number) {
    if (!USAR_RENDERS) return api.current?.go(etapas[i].avance, 3.5);
    const v = i / (etapas.length - 1);
    if (rango.current) rango.current.value = String(v * 100);
    mover(v);
  }

  return (
    <header className="hero" id="inicio">
      {USAR_RENDERS ? (
        <div className="renders">
          {etapas.map((e, i) => (
            <Image key={e.render} src={e.render} alt={i === etapa ? `Sanatorio Nordelta, etapa: ${e.nombre}` : ''} fill sizes="100vw" priority={i === etapas.length - 1} style={{ opacity: opacidad(i, avance) }} />
          ))}
        </div>
      ) : (
        <canvas ref={canvas} role="img" aria-label="Modelo 3D ilustrativo del Sanatorio Nordelta en construcción" />
      )}
      <div className="velo" />
      <div className="ancho hero-capa">
        <nav aria-label="Principal">
          <a href="#inicio" aria-label="Rola Constructora, inicio"><Logo ancho={108} /></a>
          <button type="button" className="menu-boton" aria-expanded={abierto} aria-controls="menu" onClick={() => setAbierto(!abierto)}>{abierto ? 'Cerrar' : 'Menú'}</button>
          <div id="menu" className={abierto ? 'menu abierto' : 'menu'}>
            {enlaces.map(([href, texto]) => <a key={href} href={href} onClick={() => setAbierto(false)}>{texto}</a>)}
          </div>
        </nav>
        <div className="hero-texto">
          <h1>Construimos centros médicos, oficinas y viviendas.</h1>
          <p>Más de un millón de metros cuadrados construidos en Argentina.</p>
          <a className="boton" href="#obras">Ver nuestras obras</a>
        </div>
        <div className="avance">
          <div>
            {etapas.map((e, i) => <button key={e.nombre} type="button" aria-pressed={i === etapa} onClick={() => ir(i)}>{e.nombre}</button>)}
          </div>
          <input ref={rango} type="range" min={0} max={100} step={0.5} defaultValue={100} aria-label="Avance de la obra" onInput={(e) => mover(Number(e.currentTarget.value) / 100)} />
          <p>Sanatorio Nordelta, {USAR_RENDERS ? 'imagen ilustrativa. Mové la barra.' : 'modelo ilustrativo. Mové la barra o arrastrá el edificio.'}</p>
        </div>
      </div>
    </header>
  );
}

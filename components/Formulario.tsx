'use client';

import { useEffect, useRef, useState } from 'react';
import { enviarConsulta, type Consulta } from '@/lib/enviar';
import { rubros } from '@/lib/site';

type Errores = Partial<Record<keyof Consulta, string>>;

function validar(c: Consulta): Errores {
  const e: Errores = {};
  if (c.nombre.length < 2) e.nombre = 'Escribí tu nombre.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) e.email = 'Revisá el correo: tiene que ser como nombre@empresa.com.';
  if (c.telefono && c.telefono.replace(/\D/g, '').length < 8) e.telefono = 'El teléfono necesita al menos 8 números.';
  if (c.mensaje.length < 10) e.mensaje = 'Contanos un poco más: al menos 10 letras.';
  return e;
}

export default function Formulario() {
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<'libre' | 'enviando' | 'listo' | 'fallo'>('libre');
  const [motivo, setMotivo] = useState('obra');
  const proveedor = motivo === 'proveedor';
  const form = useRef<HTMLFormElement>(null);

  // Los enlaces de proveedores llegan con ?motivo=proveedor
  useEffect(() => { if (new URLSearchParams(location.search).get('motivo') === 'proveedor') setMotivo('proveedor'); }, []);

  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const d = new FormData(ev.currentTarget);
    const t = (k: string) => String(d.get(k) ?? '').trim();
    const c: Consulta = { nombre: t('nombre'), email: t('email'), telefono: t('telefono'), motivo, rubro: t('rubro'), mensaje: t('mensaje') };
    const e = validar(c);
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) { form.current?.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus(); return; }
    setEstado('enviando');
    try { await enviarConsulta(c); setEstado('listo'); form.current?.reset(); } catch { setEstado('fallo'); }
  }

  const attrs = (k: keyof Consulta) => ({ id: k, name: k, 'aria-invalid': !!errores[k], 'aria-describedby': errores[k] ? `${k}-error` : undefined });
  const error = (k: keyof Consulta) => errores[k] && <span className="error" id={`${k}-error`}>{errores[k]}</span>;

  return (
    <form ref={form} className="formulario" onSubmit={enviar} noValidate>
      <p className="aviso">Este formulario es una demostración: todavía no envía mensajes. Para hablar con nosotros, llamanos.</p>
      <div className="campo"><label htmlFor="motivo">Motivo</label>
        <select id="motivo" name="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)}><option value="obra">Quiero construir</option><option value="proveedor">Soy proveedor o contratista</option></select></div>
      <div className="campo"><label htmlFor="nombre">Nombre</label><input {...attrs('nombre')} autoComplete="name" required />{error('nombre')}</div>
      <div className="campo"><label htmlFor="email">Correo</label><input {...attrs('email')} type="email" autoComplete="email" required />{error('email')}</div>
      <div className="campo"><label htmlFor="telefono">Teléfono (opcional)</label><input {...attrs('telefono')} type="tel" autoComplete="tel" />{error('telefono')}</div>
      {!proveedor && <div className="campo"><label htmlFor="rubro">Qué querés construir</label>
        <select id="rubro" name="rubro">{rubros.slice(1).map((r) => <option key={r}>{r}</option>)}</select></div>}
      <div className="campo"><label htmlFor="mensaje">{proveedor ? 'Qué ofrecés' : 'Tu proyecto'}</label><textarea {...attrs('mensaje')} rows={5} required />{error('mensaje')}</div>
      <button className="boton" type="submit" disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Probando…' : 'Probar formulario'}</button>
      <p role="status" className="estado">
        {estado === 'listo' && 'Los datos están bien, pero no se envió nada: es una demostración.'}
        {estado === 'fallo' && 'No se pudo completar. Probá de nuevo o llamanos.'}
      </p>
    </form>
  );
}

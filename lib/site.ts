/** Todo el contenido editable del sitio vive en este archivo. */

import { galerias } from './galerias';

/** Portada: 'video' (película renderizada en Blender) o 'modelo' (3D en vivo o tres renders). */
export const PORTADA: 'video' | 'modelo' = 'video';

/** Subir este número cada vez que cambian los videos o las fotos de la portada: evita ver versiones viejas en caché. */
export const VERSION_PORTADA = 6;

/** Dirección pública. En Vercel toma sola el dominio de producción: *.vercel.app primero, el propio cuando se conecte. */
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const sitio = dominio ? `https://${dominio}` : 'https://rolaconstructora.com';

export const enlaces = [
  { href: '/obras', texto: 'Obras' },
  { href: '/nosotros', texto: 'Nosotros' },
  { href: '/contacto', texto: 'Contacto' },
];

/**
 * Renders de Blender para la portada en modo 'modelo'.
 * Con `false` la portada usa el modelo 3D en vivo.
 * Con `true` usa las tres imágenes de /public/renders.
 */
export const USAR_RENDERS = false;

export const etapas = [
  { nombre: 'Estructura', render: '/renders/01-estructura.webp', avance: 0.45 },
  { nombre: 'Cerramiento', render: '/renders/02-cerramiento.webp', avance: 0.79 },
  { nombre: 'Obra entregada', render: '/renders/03-terminada.webp', avance: 1 },
];

export const rubros = ['Todas', 'Salud', 'Oficinas', 'Viviendas', 'Otros'] as const;
export type Rubro = (typeof rubros)[number];

export type Obra = {
  slug: string; rubro: Exclude<Rubro, 'Todas'>; nombre: string; tipo: string; lugar: string;
  /** Sin foto (null) la obra figura en el listado, pero no tiene página propia. */
  foto: string | null; alt: string;
  /** Versión cuadrada para el recorrido de la home (ideal: 2000 x 2000 px o más). Sin ella se usa `foto`. */
  fotoHome?: string;
  /** Película 3D que se arma con el scroll: nombre de los archivos en /public/video y /public/renders. */
  pelicula?: string;
  /** Datos técnicos del edificio, con fuente: aparecen sobre la película y en la ficha. */
  tecnicos?: { valor: string; rotulo: string }[];
  /** Datos por confirmar: con null no se muestran. Ver PENDIENTES.md */
  superficie: string | null; plazo: string | null; cliente: string | null; alcance: string | null;
  galeria: { src: string; alt: string; pie?: string }[];
};
const porConfirmar = { foto: null, alt: '', superficie: null, plazo: null, cliente: null, alcance: null, galeria: [] };

export const obras: Obra[] = [
  { ...porConfirmar, slug: 'sanatorio-nordelta', rubro: 'Salud', nombre: 'Sanatorio Nordelta', tipo: 'Centro médico', lugar: 'Buenos Aires', foto: '/img/nordelta.jpg', fotoHome: '/img/obras/sanatorio-nordelta/home.jpg', alt: 'Esquina vidriada del Sanatorio Nordelta con parasoles de bronce, al atardecer',
    galeria: [
      ...galerias['sanatorio-nordelta'],
      { src: '/renders/obra-estructura.webp', alt: 'Recreación 3D: columnas y losas del sanatorio con dos grúas', pie: 'Imagen ilustrativa.' },
      { src: '/renders/obra-cerramiento.webp', alt: 'Recreación 3D: colocación de vidrios, paneles y parasoles', pie: 'Imagen ilustrativa.' },
      { src: '/renders/obra-entregada.webp', alt: 'Recreación 3D: el sanatorio terminado e iluminado al anochecer', pie: 'Imagen ilustrativa.' },
    ] },
  { ...porConfirmar, slug: 'aeroparque', rubro: 'Oficinas', nombre: 'Aeroparque', tipo: 'Oficinas', lugar: 'Buenos Aires', foto: '/img/obras/aeroparque/01.jpg', alt: 'Fachada vidriada de las oficinas de Aeroparque', galeria: galerias['aeroparque'] },
  { ...porConfirmar, slug: 'de-los-arcos', pelicula: 'arcos', rubro: 'Salud', nombre: 'Sanatorio de los Arcos', tipo: 'Centro médico', lugar: 'Palermo, Buenos Aires', foto: '/img/obras/de-los-arcos/01.jpg', alt: 'Sanatorio de los Arcos iluminado de noche', galeria: galerias['de-los-arcos'],
    // Son datos del sanatorio completo, no de lo que hizo Rola. Fuente: Swiss Medical, 30/08/2012, en mercado.com.ar
    tecnicos: [
      { valor: '38.500 m²', rotulo: 'Superficie en dos torres' },
      { valor: '2006', rotulo: 'Primera torre inaugurada' },
      { valor: '2010', rotulo: 'Inicio de segunda torre' },
      { valor: '9', rotulo: 'Quirófanos' },
    ] },
  { ...porConfirmar, slug: 'osde-oficina-central', rubro: 'Oficinas', nombre: 'OSDE, oficina central', tipo: 'Oficinas', lugar: 'Buenos Aires', foto: '/img/obras/osde-oficina-central/01.jpg', alt: 'Trabajadores arman la estructura de la oficina central de OSDE', galeria: galerias['osde-oficina-central'] },
  { ...porConfirmar, slug: 'viviendas-canning', rubro: 'Viviendas', nombre: '252 viviendas de interés social', tipo: 'Viviendas', lugar: 'Canning, Buenos Aires', foto: '/img/obras/viviendas-canning/01.jpg', alt: 'Edificios de viviendas en construcción con andamios', galeria: galerias['viviendas-canning'] },
  { ...porConfirmar, slug: 'laboratorio-central', rubro: 'Salud', nombre: 'Laboratorio central', tipo: 'Laboratorio', lugar: 'Argentina', foto: '/img/obras/laboratorio-central/01.jpg', alt: 'Dos personas trabajan junto a los equipos del laboratorio', galeria: galerias['laboratorio-central'] },
  { ...porConfirmar, slug: 'clinica-olivos', rubro: 'Salud', nombre: 'Clínica Olivos', tipo: 'Centro médico', lugar: 'Buenos Aires', foto: '/img/obras/clinica-olivos/01.jpg', alt: 'Recepción de la Clínica Olivos con paneles de madera', galeria: galerias['clinica-olivos'] },
  { ...porConfirmar, slug: 'centro-medico-recoleta', rubro: 'Salud', nombre: 'Centro médico Recoleta', tipo: 'Centro médico', lugar: 'Buenos Aires', foto: '/img/obras/centro-medico-recoleta/01.jpg', alt: 'Sala de espera con murales botánicos y luz indirecta', galeria: galerias['centro-medico-recoleta'] },
  { ...porConfirmar, slug: 'swiss-medical-dot-baires', rubro: 'Salud', nombre: 'Swiss Medical Dot Baires', tipo: 'Centro médico', lugar: 'Buenos Aires', foto: '/img/obras/swiss-medical-dot-baires/01.jpg', alt: 'Recepción curva blanca con cielorraso luminoso', galeria: galerias['swiss-medical-dot-baires'] },
  { ...porConfirmar, slug: 'smg-seguros', rubro: 'Salud', nombre: 'SMG Seguros', tipo: 'Centro médico', lugar: 'Buenos Aires', foto: '/img/obras/smg-seguros/01.jpg', alt: 'Recepción de SMG Seguros con panel curvo de madera', galeria: galerias['smg-seguros'] },
  { ...porConfirmar, slug: 'smg-comodoro', rubro: 'Oficinas', nombre: 'SMG Comodoro', tipo: 'Oficinas', lugar: 'Comodoro Rivadavia' },
  { ...porConfirmar, slug: 'edificio-viviendas-comodoro', rubro: 'Viviendas', nombre: 'Edificio de viviendas', tipo: 'Viviendas', lugar: 'Comodoro Rivadavia', superficie: '1.780 m²', foto: '/img/obras/edificio-viviendas-comodoro/01.jpg', alt: 'Edificio de viviendas en esquina, visto desde la avenida', galeria: galerias['edificio-viviendas-comodoro'] },
  { ...porConfirmar, slug: 'escuela-petroleros', rubro: 'Otros', nombre: 'Escuela Petroleros', tipo: 'Escuela', lugar: 'Comodoro Rivadavia', foto: '/img/obras/escuela-petroleros/01.jpg', alt: 'Escuela Petroleros: edificio de tres niveles con frente vidriado', galeria: galerias['escuela-petroleros'] },
  { ...porConfirmar, slug: 'lavadero-central', rubro: 'Otros', nombre: 'Lavadero central', tipo: 'Lavadero', lugar: 'Buenos Aires', foto: '/img/obras/lavadero-central/01.jpg', alt: 'Secadoras industriales y carros con ropa blanca', galeria: galerias['lavadero-central'] },
];

export type ObraConFoto = Obra & { foto: string };
export const obrasConFoto = obras.filter((o): o is ObraConFoto => o.foto !== null);
/** Obras que recorre la home; el resto está en /obras. */
export const destacadas = obrasConFoto.slice(0, 6);

/** Qué se compromete a cuidar Rola. Resume lo que dice su sitio actual en "Nuestro enfoque". */
export const compromisos = [
  { titulo: 'Plazo', texto: 'Revisamos cada etapa antes de empezarla.' },
  { titulo: 'Presupuesto', texto: 'Trabajamos con tu equipo desde el proyecto.' },
  { titulo: 'Calidad', texto: 'Controlamos la obra de principio a fin.' },
  { titulo: 'Seguridad', texto: 'Supervisamos el trabajo todos los días.' },
];

/** Paneles de rubros de la home. */
export const paneles: { rubro: Exclude<Rubro, 'Todas' | 'Otros'>; texto: string; foto: string }[] = [
  { rubro: 'Salud', texto: 'Sanatorios, centros médicos y laboratorios', foto: '/img/obras/de-los-arcos/01.jpg' },
  { rubro: 'Oficinas', texto: 'Sedes centrales y edificios de trabajo', foto: '/img/obras/aeroparque/01.jpg' },
  { rubro: 'Viviendas', texto: 'Edificios y conjuntos de viviendas', foto: '/img/obras/viviendas-canning/01.jpg' },
];

/** Cifras de la home. `mas` antepone un "+". Los m² están por confirmar con Rola; las de obras se cuentan solas a partir del listado. */
export const cifras: { valor: number; texto: string; mas?: boolean }[] = [
  { valor: 990000, texto: 'm² construidos', mas: true },
  { valor: obras.length, texto: 'obras en Argentina' },
  { valor: obras.filter((o) => o.tipo === 'Centro médico').length, texto: 'centros médicos en Buenos Aires' },
  { valor: 252, texto: 'viviendas de interés social en Canning' },
];

/** Completar con datos reales. Mientras diga null, la fila no se muestra. */
export const datos: { rotulo: string; valor: string | null }[] = [
  { rotulo: 'Trayectoria', valor: null },
  { rotulo: 'Certificaciones', valor: null },
  { rotulo: 'En obra hoy', valor: null },
];

export const contacto = {
  telefono: '+54 11 4574 9664',
  telefonoLink: 'tel:+541145749664',
  direccion: ['Av. del Libertador 5926', 'Ciudad Autónoma de Buenos Aires'],
  mapa: 'https://www.google.com/maps/search/?api=1&query=Av.+del+Libertador+5926,+Buenos+Aires',
  todasLasObras: 'https://rolaconstructora.com/our-work',
};

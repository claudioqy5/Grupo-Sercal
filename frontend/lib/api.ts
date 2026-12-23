import type { InicioData, MenuItem, ProgramaDetalle, ProgramaResumen, Categoria, Pagina } from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://gruposercal.edu.pe';

const FALLBACK_MENUS: MenuItem[] = [
  { menuId: 1, ubicacion: 'Encabezado', texto: 'Inicio', url: '/', abrirNuevaPestana: false, orden: 1, activo: true },
  { menuId: 2, ubicacion: 'Encabezado', texto: 'Programas', url: '/programas', abrirNuevaPestana: false, orden: 2, activo: true },
  { menuId: 3, ubicacion: 'Encabezado', texto: 'Verificar Certificado', url: '/verificar-certificado', abrirNuevaPestana: false, orden: 3, activo: true },
  { menuId: 4, ubicacion: 'Encabezado', texto: 'Nosotros', url: '/nosotros', abrirNuevaPestana: false, orden: 4, activo: true },
  { menuId: 5, ubicacion: 'Encabezado', texto: 'Contacto', url: '/contacto', abrirNuevaPestana: false, orden: 5, activo: true },
  { menuId: 6, ubicacion: 'Encabezado', texto: 'Aula Virtual', url: 'https://gruposercal.edu.pe/', abrirNuevaPestana: true, orden: 6, activo: true },
  { menuId: 7, ubicacion: 'PieDePagina', texto: 'Libro de Reclamaciones', url: '/libro-reclamaciones', abrirNuevaPestana: false, orden: 1, activo: true },
  { menuId: 8, ubicacion: 'PieDePagina', texto: 'Trabaja con Nosotros', url: '/trabaja-con-nosotros', abrirNuevaPestana: false, orden: 2, activo: true },
  { menuId: 9, ubicacion: 'PieDePagina', texto: 'Términos y Condiciones', url: '/terminos-y-condiciones', abrirNuevaPestana: false, orden: 3, activo: true },
];

const FALLBACK_CONFIG: Record<string, string> = {
  NOMBRE_SITIO: 'GRUPO SERCAL',
  WHATSAPP: '+51997099683',
  CORREO_CONTACTO: 'contacto@gruposercal.edu.pe',
  AULA_VIRTUAL_URL: 'https://gruposercal.edu.pe/',
  ASISTENTE_ACTIVO: '1',
  ASISTENTE_NOMBRE: 'Asistente Sercal',
  PAGOS_ACTIVOS: '0',
};

async function safeFetch<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getConfiguracion(): Promise<{ configuracion: Record<string, string>; menus: MenuItem[] }> {
  const data = await safeFetch<{ configuracion: Record<string, string>; menus: MenuItem[] }>('/api/public/configuracion');
  if (!data) return { configuracion: FALLBACK_CONFIG, menus: FALLBACK_MENUS };
  return {
    configuracion: { ...FALLBACK_CONFIG, ...data.configuracion },
    menus: data.menus?.length ? data.menus : FALLBACK_MENUS,
  };
}

export async function getInicio(): Promise<InicioData> {
  const data = await safeFetch<InicioData>('/api/public/inicio');
  if (data) return { ...data, configuracion: { ...FALLBACK_CONFIG, ...data.configuracion } };

  return {
    configuracion: FALLBACK_CONFIG,
    menus: FALLBACK_MENUS,
    anuncios: [],
    categorias: [
      { categoriaId: 1, nombre: 'Gestión Pública', urlAmigable: 'gestion-publica', descripcion: 'Programas actualizados en normativa, contrataciones y gestión del Estado.' },
      { categoriaId: 2, nombre: 'Minería e Ingeniería', urlAmigable: 'mineria-ingenieria', descripcion: 'Capacitación especializada para operaciones mineras y seguridad industrial.' },
      { categoriaId: 3, nombre: 'Ofimática y Administración', urlAmigable: 'ofimatica-administracion', descripcion: 'Herramientas digitales, trámite documentario y gestión administrativa.' },
      { categoriaId: 4, nombre: 'Capacitación Técnica', urlAmigable: 'capacitacion-tecnica', descripcion: 'Cursos prácticos y técnicos orientados a la empleabilidad inmediata.' },
    ],
    destacados: [],
    paginasInicio: [],
  };
}

export async function getCategorias(): Promise<Categoria[]> {
  return (await safeFetch<Categoria[]>('/api/public/categorias')) ?? [];
}

export async function getProgramas(params?: { categoria?: string; tipo?: string; buscar?: string }): Promise<ProgramaResumen[]> {
  const qs = new URLSearchParams();
  if (params?.categoria) qs.set('categoria', params.categoria);
  if (params?.tipo) qs.set('tipo', params.tipo);
  if (params?.buscar) qs.set('buscar', params.buscar);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return (await safeFetch<ProgramaResumen[]>(`/api/public/programas${query}`, 30)) ?? [];
}

export async function getProgramaDetalle(urlAmigable: string): Promise<ProgramaDetalle | null> {
  return await safeFetch<ProgramaDetalle>(`/api/public/programas/${encodeURIComponent(urlAmigable)}`, 30);
}

export async function getPagina(urlAmigable: string): Promise<Pagina | null> {
  return await safeFetch<Pagina>(`/api/public/paginas/${encodeURIComponent(urlAmigable)}`, 60);
}

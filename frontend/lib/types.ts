export interface MenuItem {
  menuId: number;
  menuPadreId?: number | null;
  ubicacion: string;
  texto: string;
  url: string;
  abrirNuevaPestana: boolean;
  orden: number;
  activo: boolean;
}

export interface AnuncioPortada {
  anuncioId: number;
  titulo: string;
  subtitulo?: string | null;
  imagenEscritorioUrl: string;
  imagenMovilUrl?: string | null;
  textoBoton?: string | null;
  urlBoton?: string | null;
  orden: number;
}

export interface Categoria {
  categoriaId: number;
  nombre: string;
  urlAmigable: string;
  descripcion?: string | null;
  icono?: string | null;
  totalProgramas?: number;
}

export interface ProgramaResumen {
  programaId: number;
  tipoPrograma: string;
  titulo: string;
  urlAmigable: string;
  resumen?: string | null;
  modalidad: string;
  horasAcademicas?: number | null;
  fechaInicio?: string | null;
  moneda: string;
  precioRegular?: number | null;
  precioPromo?: number | null;
  imagenPortadaUrl?: string | null;
  categoriaNombre: string;
  categoriaUrl: string;
}

export interface ProgramaDetalle extends ProgramaResumen {
  categoriaId: number;
  descripcionHtml?: string | null;
  temarioJson?: string | null;
  docentesJson?: string | null;
  horario?: string | null;
  brochurePdfUrl?: string | null;
  urlAulaVirtual?: string | null;
  certificacionTexto?: string | null;
  destacado: boolean;
}

export interface Pagina {
  paginaId: number;
  urlAmigable: string;
  titulo: string;
  contenidoHtml?: string | null;
  datosExtraJson?: string | null;
  tituloBuscador?: string | null;
  descripcionBuscador?: string | null;
}

export interface Certificado {
  certificadoId: number;
  codigoVerificacion: string;
  tipoDocumento: string;
  numeroDocumento: string;
  nombreCompleto: string;
  nombrePrograma: string;
  tipoCertificado?: string | null;
  horasAcademicas?: number | null;
  notaFinal?: number | null;
  fechaEmision: string;
  archivoPdfUrl?: string | null;
  codigoQr: string;
  estado: string;
}

export interface InicioData {
  configuracion: Record<string, string>;
  menus: MenuItem[];
  anuncios: AnuncioPortada[];
  categorias: Categoria[];
  destacados: ProgramaResumen[];
  paginasInicio: Pagina[];
}

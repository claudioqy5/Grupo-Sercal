namespace GrupoSercal.Api.Models;

public class Usuario
{
    public int UsuarioId { get; set; }
    public string NombreCompleto { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public string ClaveCifrada { get; set; } = string.Empty;
    public string Rol { get; set; } = "Editor"; // Administrador | Editor | Soporte
    public string? Telefono { get; set; }
    public bool Activo { get; set; } = true;
    public DateTime? UltimoAcceso { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.Now;
}

public class ConfiguracionSitio
{
    public int ConfiguracionId { get; set; }
    public string Clave { get; set; } = string.Empty;
    public string? Valor { get; set; }
    public string Grupo { get; set; } = "General";
    public string? Descripcion { get; set; }
    public bool VisibleAlPublico { get; set; } = true;
    public DateTime FechaActualizacion { get; set; } = DateTime.Now;
}

public class Menu
{
    public int MenuId { get; set; }
    public int? MenuPadreId { get; set; }
    public string Ubicacion { get; set; } = "Encabezado"; // Encabezado | PieDePagina
    public string Texto { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public bool AbrirNuevaPestana { get; set; }
    public int Orden { get; set; }
    public bool Activo { get; set; } = true;
}

public class AnuncioPortada
{
    public int AnuncioId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string? Subtitulo { get; set; }
    public string ImagenEscritorioUrl { get; set; } = string.Empty;
    public string? ImagenMovilUrl { get; set; }
    public string? TextoBoton { get; set; }
    public string? UrlBoton { get; set; }
    public int Orden { get; set; }
    public bool Activo { get; set; } = true;
    public DateTime FechaCreacion { get; set; } = DateTime.Now;
}

public class Pagina
{
    public int PaginaId { get; set; }
    public string UrlAmigable { get; set; } = string.Empty;
    public string Titulo { get; set; } = string.Empty;
    public string? ContenidoHtml { get; set; }
    public string? DatosExtraJson { get; set; }
    public string? TituloBuscador { get; set; }
    public string? DescripcionBuscador { get; set; }
    public bool UsarEnAsistente { get; set; } = true;
    public bool Activo { get; set; } = true;
    public DateTime FechaActualizacion { get; set; } = DateTime.Now;
}

public class Categoria
{
    public int CategoriaId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string UrlAmigable { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public string? Icono { get; set; }
    public int Orden { get; set; }
    public bool Activo { get; set; } = true;

    public ICollection<Programa> Programas { get; set; } = new List<Programa>();
}

public class Programa
{
    public int ProgramaId { get; set; }
    public int CategoriaId { get; set; }
    public string TipoPrograma { get; set; } = "Curso"; // Curso | Diplomado | Especializacion | Taller
    public string Titulo { get; set; } = string.Empty;
    public string UrlAmigable { get; set; } = string.Empty;
    public string? Resumen { get; set; }
    public string? DescripcionHtml { get; set; }
    public string? TemarioJson { get; set; }
    public string? DocentesJson { get; set; }
    public string Modalidad { get; set; } = "Virtual";
    public int? HorasAcademicas { get; set; }
    public DateOnly? FechaInicio { get; set; }
    public string? Horario { get; set; }
    public string Moneda { get; set; } = "PEN";
    public decimal? PrecioRegular { get; set; }
    public decimal? PrecioPromo { get; set; }
    public string? ImagenPortadaUrl { get; set; }
    public string? BrochurePdfUrl { get; set; }
    public string? UrlAulaVirtual { get; set; }
    public string? CertificacionTexto { get; set; }
    public bool Destacado { get; set; }
    public string Estado { get; set; } = "Publicado"; // Borrador | Publicado | Archivado
    public int Orden { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.Now;
    public DateTime? FechaActualizacion { get; set; }

    public Categoria? Categoria { get; set; }
}

public class Certificado
{
    public long CertificadoId { get; set; }
    public int? ProgramaId { get; set; }
    public string CodigoVerificacion { get; set; } = string.Empty;
    public string TipoDocumento { get; set; } = "DNI";
    public string NumeroDocumento { get; set; } = string.Empty;
    public string NombreCompleto { get; set; } = string.Empty;
    public string? Correo { get; set; }
    public string NombrePrograma { get; set; } = string.Empty;
    public string? TipoCertificado { get; set; }
    public int? HorasAcademicas { get; set; }
    public decimal? NotaFinal { get; set; }
    public DateOnly FechaEmision { get; set; }
    public string? ArchivoPdfUrl { get; set; }
    public Guid CodigoQr { get; set; } = Guid.NewGuid();
    public string Estado { get; set; } = "Vigente"; // Vigente | Revocado | Anulado
    public string? Observaciones { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.Now;

    public Programa? Programa { get; set; }
}

public class Interesado
{
    public long InteresadoId { get; set; }
    public int? ProgramaId { get; set; }
    public int? UsuarioAsignadoId { get; set; }
    public string TipoSolicitud { get; set; } = "Inscripcion"; // Inscripcion | Contacto | Postulacion | Asistente
    public string NombreCompleto { get; set; } = string.Empty;
    public string? Correo { get; set; }
    public string? Telefono { get; set; }
    public string? NumeroDocumento { get; set; }
    public string? Especialidad { get; set; }
    public string? ArchivoCvUrl { get; set; }
    public string? Mensaje { get; set; }
    public string Estado { get; set; } = "Nuevo"; // Nuevo | Contactado | Matriculado | Descartado
    public string? NotasInternas { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.Now;
    public DateTime? FechaActualizacion { get; set; }

    public Programa? Programa { get; set; }
    public Usuario? UsuarioAsignado { get; set; }
}

public class LibroReclamo
{
    public long ReclamoId { get; set; }
    public int? UsuarioResponsableId { get; set; }
    public string CodigoSeguimiento { get; set; } = string.Empty;
    public string TipoDocumento { get; set; } = "DNI";
    public string NumeroDocumento { get; set; } = string.Empty;
    public string NombreCompleto { get; set; } = string.Empty;
    public bool EsMenorEdad { get; set; }
    public string? NombreApoderado { get; set; }
    public string Correo { get; set; } = string.Empty;
    public string Telefono { get; set; } = string.Empty;
    public string Direccion { get; set; } = string.Empty;
    public string TipoBien { get; set; } = "Servicio"; // Servicio | Producto
    public decimal? MontoReclamado { get; set; }
    public string TipoRegistro { get; set; } = "Reclamo"; // Reclamo | Queja
    public string Detalle { get; set; } = string.Empty;
    public string PedidoConsumidor { get; set; } = string.Empty;
    public string Estado { get; set; } = "Pendiente";
    public string? RespuestaProveedor { get; set; }
    public DateTime? FechaRespuesta { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.Now;

    public Usuario? UsuarioResponsable { get; set; }
}

public class OrdenPago
{
    public long OrdenPagoId { get; set; }
    public int ProgramaId { get; set; }
    public long? InteresadoId { get; set; }
    public string CodigoOrden { get; set; } = string.Empty;
    public string ClienteNombre { get; set; } = string.Empty;
    public string ClienteCorreo { get; set; } = string.Empty;
    public string? ClienteTelefono { get; set; }
    public string? ClienteDocumento { get; set; }
    public string Moneda { get; set; } = "PEN";
    public decimal Subtotal { get; set; }
    public decimal Descuento { get; set; }
    public decimal Total { get; set; }
    public string? PasarelaPago { get; set; }
    public string? CodigoTransaccion { get; set; }
    public string? RespuestaPasarelaJson { get; set; }
    public string Estado { get; set; } = "Pendiente";
    public DateTime? FechaPago { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.Now;

    public Programa? Programa { get; set; }
    public Interesado? Interesado { get; set; }
}

public class ConversacionChatbot
{
    public long MensajeId { get; set; }
    public Guid CodigoSesion { get; set; }
    public long? InteresadoId { get; set; }
    public int? ProgramaSugeridoId { get; set; }
    public string Remitente { get; set; } = "Usuario"; // Usuario | Asistente
    public string Mensaje { get; set; } = string.Empty;
    public string? Intencion { get; set; }
    public bool? FueUtil { get; set; }
    public DateTime Fecha { get; set; } = DateTime.Now;

    public Interesado? Interesado { get; set; }
    public Programa? ProgramaSugerido { get; set; }
}

using GrupoSercal.Api.Data;
using GrupoSercal.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrupoSercal.Api.Controllers;

public record CrearInteresadoRequest(
    int? ProgramaId,
    string TipoSolicitud,
    string NombreCompleto,
    string? Correo,
    string? Telefono,
    string? NumeroDocumento,
    string? Especialidad,
    string? ArchivoCvUrl,
    string? Mensaje);

public record CrearReclamoRequest(
    string TipoDocumento,
    string NumeroDocumento,
    string NombreCompleto,
    bool EsMenorEdad,
    string? NombreApoderado,
    string Correo,
    string Telefono,
    string Direccion,
    string TipoBien,
    decimal? MontoReclamado,
    string TipoRegistro,
    string Detalle,
    string PedidoConsumidor);

public record CrearOrdenPagoRequest(
    int ProgramaId,
    string ClienteNombre,
    string ClienteCorreo,
    string? ClienteTelefono,
    string? ClienteDocumento);

[ApiController]
[Route("api/public")]
public class PublicController(GrupoSercalContext db) : ControllerBase
{
    [HttpGet("inicio")]
    public async Task<IActionResult> Inicio()
    {
        var configuracion = await db.ConfiguracionSitio
            .Where(c => c.VisibleAlPublico)
            .ToDictionaryAsync(c => c.Clave, c => c.Valor ?? "");

        var menus = await db.Menus
            .Where(m => m.Activo)
            .OrderBy(m => m.Orden)
            .ToListAsync();

        var anuncios = await db.AnunciosPortada
            .Where(a => a.Activo)
            .OrderBy(a => a.Orden)
            .ToListAsync();

        var categorias = await db.Categorias
            .Where(c => c.Activo)
            .OrderBy(c => c.Orden)
            .Select(c => new
            {
                c.CategoriaId,
                c.Nombre,
                c.UrlAmigable,
                c.Descripcion,
                c.Icono,
                TotalProgramas = c.Programas.Count(p => p.Estado == "Publicado")
            })
            .ToListAsync();

        var destacados = await db.Programas
            .Include(p => p.Categoria)
            .Where(p => p.Estado == "Publicado" && p.Destacado)
            .OrderBy(p => p.Orden)
            .Take(6)
            .Select(p => new
            {
                p.ProgramaId,
                p.TipoPrograma,
                p.Titulo,
                p.UrlAmigable,
                p.Resumen,
                p.Modalidad,
                p.HorasAcademicas,
                p.FechaInicio,
                p.Moneda,
                p.PrecioRegular,
                p.PrecioPromo,
                p.ImagenPortadaUrl,
                CategoriaNombre = p.Categoria != null ? p.Categoria.Nombre : "",
                CategoriaUrl = p.Categoria != null ? p.Categoria.UrlAmigable : ""
            })
            .ToListAsync();

        var paginasInicio = await db.Paginas
            .Where(p => p.Activo && (
                p.UrlAmigable == "inicio-metricas" ||
                p.UrlAmigable == "convenios" ||
                p.UrlAmigable == "testimonios" ||
                p.UrlAmigable == "preguntas-frecuentes"))
            .ToListAsync();

        return Ok(new { configuracion, menus, anuncios, categorias, destacados, paginasInicio });
    }

    [HttpGet("configuracion")]
    public async Task<IActionResult> Configuracion()
    {
        var configuracion = await db.ConfiguracionSitio
            .Where(c => c.VisibleAlPublico)
            .ToDictionaryAsync(c => c.Clave, c => c.Valor ?? "");

        var menus = await db.Menus
            .Where(m => m.Activo)
            .OrderBy(m => m.Orden)
            .ToListAsync();

        return Ok(new { configuracion, menus });
    }

    [HttpGet("categorias")]
    public async Task<IActionResult> Categorias()
    {
        var lista = await db.Categorias
            .Where(c => c.Activo)
            .OrderBy(c => c.Orden)
            .Select(c => new
            {
                c.CategoriaId,
                c.Nombre,
                c.UrlAmigable,
                c.Descripcion,
                c.Icono,
                TotalProgramas = c.Programas.Count(p => p.Estado == "Publicado")
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpGet("programas")]
    public async Task<IActionResult> Programas(
        [FromQuery] string? categoria,
        [FromQuery] string? tipo,
        [FromQuery] string? buscar)
    {
        var q = db.Programas
            .Include(p => p.Categoria)
            .Where(p => p.Estado == "Publicado")
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(categoria))
            q = q.Where(p => p.Categoria != null && p.Categoria.UrlAmigable == categoria);

        if (!string.IsNullOrWhiteSpace(tipo))
            q = q.Where(p => p.TipoPrograma == tipo);

        if (!string.IsNullOrWhiteSpace(buscar))
            q = q.Where(p => p.Titulo.Contains(buscar) || (p.Resumen != null && p.Resumen.Contains(buscar)));

        var lista = await q
            .OrderByDescending(p => p.Destacado)
            .ThenBy(p => p.Orden)
            .Select(p => new
            {
                p.ProgramaId,
                p.TipoPrograma,
                p.Titulo,
                p.UrlAmigable,
                p.Resumen,
                p.Modalidad,
                p.HorasAcademicas,
                p.FechaInicio,
                p.Moneda,
                p.PrecioRegular,
                p.PrecioPromo,
                p.ImagenPortadaUrl,
                p.Destacado,
                CategoriaNombre = p.Categoria != null ? p.Categoria.Nombre : "",
                CategoriaUrl = p.Categoria != null ? p.Categoria.UrlAmigable : ""
            })
            .ToListAsync();

        return Ok(lista);
    }

    [HttpGet("programas/{urlAmigable}")]
    public async Task<IActionResult> ProgramaDetalle(string urlAmigable)
    {
        var programa = await db.Programas
            .Include(p => p.Categoria)
            .FirstOrDefaultAsync(p => p.UrlAmigable == urlAmigable && p.Estado == "Publicado");

        if (programa is null)
            return NotFound(new { mensaje = "Programa no encontrado." });

        return Ok(new
        {
            programa.ProgramaId,
            programa.CategoriaId,
            CategoriaNombre = programa.Categoria?.Nombre ?? "",
            CategoriaUrl = programa.Categoria?.UrlAmigable ?? "",
            programa.TipoPrograma,
            programa.Titulo,
            programa.UrlAmigable,
            programa.Resumen,
            programa.DescripcionHtml,
            programa.TemarioJson,
            programa.DocentesJson,
            programa.Modalidad,
            programa.HorasAcademicas,
            programa.FechaInicio,
            programa.Horario,
            programa.Moneda,
            programa.PrecioRegular,
            programa.PrecioPromo,
            programa.ImagenPortadaUrl,
            programa.BrochurePdfUrl,
            programa.UrlAulaVirtual,
            programa.CertificacionTexto,
            programa.Destacado
        });
    }

    [HttpGet("paginas/{urlAmigable}")]
    public async Task<IActionResult> Pagina(string urlAmigable)
    {
        var pagina = await db.Paginas
            .FirstOrDefaultAsync(p => p.UrlAmigable == urlAmigable && p.Activo);

        if (pagina is null) return NotFound(new { mensaje = "Página no encontrada." });
        return Ok(pagina);
    }

    [HttpGet("certificados/verificar")]
    public async Task<IActionResult> VerificarCertificado([FromQuery] string consulta)
    {
        if (string.IsNullOrWhiteSpace(consulta))
            return BadRequest(new { mensaje = "Ingresa un DNI o código de verificación." });

        var q = consulta.Trim();
        var resultados = await db.Certificados
            .Where(c => c.CodigoVerificacion == q || c.NumeroDocumento == q || c.CodigoQr.ToString() == q)
            .OrderByDescending(c => c.FechaEmision)
            .Select(c => new
            {
                c.CertificadoId,
                c.CodigoVerificacion,
                c.TipoDocumento,
                c.NumeroDocumento,
                c.NombreCompleto,
                c.NombrePrograma,
                c.TipoCertificado,
                c.HorasAcademicas,
                c.NotaFinal,
                c.FechaEmision,
                c.ArchivoPdfUrl,
                c.CodigoQr,
                c.Estado
            })
            .ToListAsync();

        return Ok(resultados);
    }

    [HttpPost("interesados")]
    public async Task<IActionResult> RegistrarInteresado([FromBody] CrearInteresadoRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.NombreCompleto))
            return BadRequest(new { mensaje = "El nombre completo es obligatorio." });

        var entidad = new Interesado
        {
            ProgramaId = req.ProgramaId,
            TipoSolicitud = string.IsNullOrWhiteSpace(req.TipoSolicitud) ? "Inscripcion" : req.TipoSolicitud,
            NombreCompleto = req.NombreCompleto.Trim(),
            Correo = req.Correo?.Trim(),
            Telefono = req.Telefono?.Trim(),
            NumeroDocumento = req.NumeroDocumento?.Trim(),
            Especialidad = req.Especialidad?.Trim(),
            ArchivoCvUrl = req.ArchivoCvUrl?.Trim(),
            Mensaje = req.Mensaje?.Trim(),
            Estado = "Nuevo"
        };

        db.Interesados.Add(entidad);
        await db.SaveChangesAsync();

        return Ok(new { mensaje = "Solicitud registrada correctamente. Un asesor se pondrá en contacto contigo.", entidad.InteresadoId });
    }

    [HttpPost("libro-reclamaciones")]
    public async Task<IActionResult> RegistrarReclamo([FromBody] CrearReclamoRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.NombreCompleto) || string.IsNullOrWhiteSpace(req.Detalle))
            return BadRequest(new { mensaje = "Completa los campos obligatorios del reclamo." });

        var correlativo = await db.LibroReclamaciones.CountAsync() + 1;
        var codigo = $"LR-{DateTime.Now.Year}-{correlativo:D5}";

        var entidad = new LibroReclamo
        {
            CodigoSeguimiento = codigo,
            TipoDocumento = req.TipoDocumento,
            NumeroDocumento = req.NumeroDocumento.Trim(),
            NombreCompleto = req.NombreCompleto.Trim(),
            EsMenorEdad = req.EsMenorEdad,
            NombreApoderado = req.NombreApoderado?.Trim(),
            Correo = req.Correo.Trim(),
            Telefono = req.Telefono.Trim(),
            Direccion = req.Direccion.Trim(),
            TipoBien = req.TipoBien,
            MontoReclamado = req.MontoReclamado,
            TipoRegistro = req.TipoRegistro,
            Detalle = req.Detalle.Trim(),
            PedidoConsumidor = req.PedidoConsumidor.Trim(),
            Estado = "Pendiente"
        };

        db.LibroReclamaciones.Add(entidad);
        await db.SaveChangesAsync();

        return Ok(new { mensaje = "Registro guardado en el Libro de Reclamaciones.", codigoSeguimiento = codigo });
    }

    // Listo para conectar Culqi, Mercado Pago, Niubiz o Izipay más adelante
    [HttpPost("ordenes-pago")]
    public async Task<IActionResult> CrearOrdenPago([FromBody] CrearOrdenPagoRequest req)
    {
        var programa = await db.Programas.FirstOrDefaultAsync(p => p.ProgramaId == req.ProgramaId && p.Estado == "Publicado");
        if (programa is null)
            return NotFound(new { mensaje = "Programa no encontrado." });

        var monto = programa.PrecioPromo ?? programa.PrecioRegular ?? 0m;
        var correlativo = await db.OrdenesPago.CountAsync() + 1;
        var codigo = $"ORD-{DateTime.Now.Year}-{correlativo:D5}";

        var orden = new OrdenPago
        {
            ProgramaId = programa.ProgramaId,
            CodigoOrden = codigo,
            ClienteNombre = req.ClienteNombre.Trim(),
            ClienteCorreo = req.ClienteCorreo.Trim(),
            ClienteTelefono = req.ClienteTelefono?.Trim(),
            ClienteDocumento = req.ClienteDocumento?.Trim(),
            Moneda = programa.Moneda,
            Subtotal = monto,
            Descuento = 0,
            Total = monto,
            Estado = "Pendiente"
        };

        db.OrdenesPago.Add(orden);
        await db.SaveChangesAsync();

        var pagosActivos = await db.ConfiguracionSitio
            .Where(c => c.Clave == "PAGOS_ACTIVOS")
            .Select(c => c.Valor)
            .FirstOrDefaultAsync() == "1";

        return Ok(new
        {
            orden.OrdenPagoId,
            orden.CodigoOrden,
            orden.Moneda,
            orden.Total,
            pagosActivos,
            mensaje = pagosActivos
                ? "Orden creada, lista para procesar con la pasarela."
                : "Pre-orden registrada. La pasarela en línea se activará próximamente; un asesor confirmará tu inscripción."
        });
    }

    [HttpGet("sitemap")]
    public async Task<IActionResult> Sitemap()
    {
        var programas = await db.Programas
            .Where(p => p.Estado == "Publicado")
            .Select(p => new { p.UrlAmigable, p.FechaActualizacion, p.FechaCreacion })
            .ToListAsync();

        var categorias = await db.Categorias
            .Where(c => c.Activo)
            .Select(c => c.UrlAmigable)
            .ToListAsync();

        var paginas = await db.Paginas
            .Where(p => p.Activo)
            .Select(p => new { p.UrlAmigable, p.FechaActualizacion })
            .ToListAsync();

        return Ok(new { programas, categorias, paginas });
    }
}

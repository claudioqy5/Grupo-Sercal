using GrupoSercal.Api.Data;
using GrupoSercal.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrupoSercal.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/admin")]
public class AdminController(GrupoSercalContext db) : ControllerBase
{
    [HttpGet("resumen")]
    public async Task<IActionResult> Resumen()
    {
        return Ok(new
        {
            programas = await db.Programas.CountAsync(),
            categorias = await db.Categorias.CountAsync(),
            certificados = await db.Certificados.CountAsync(),
            interesadosNuevos = await db.Interesados.CountAsync(i => i.Estado == "Nuevo"),
            reclamosPendientes = await db.LibroReclamaciones.CountAsync(r => r.Estado == "Pendiente"),
            ordenesPago = await db.OrdenesPago.CountAsync(),
            mensajesChatbot = await db.ConversacionesChatbot.CountAsync()
        });
    }

    // --- PROGRAMAS ---
    [HttpGet("programas")]
    public async Task<IActionResult> ListarProgramas() =>
        Ok(await db.Programas.Include(p => p.Categoria).OrderByDescending(p => p.ProgramaId).ToListAsync());

    [HttpPost("programas")]
    public async Task<IActionResult> CrearPrograma([FromBody] Programa p)
    {
        p.FechaCreacion = DateTime.Now;
        db.Programas.Add(p);
        await db.SaveChangesAsync();
        return Ok(p);
    }

    [HttpPut("programas/{id:int}")]
    public async Task<IActionResult> ActualizarPrograma(int id, [FromBody] Programa input)
    {
        var item = await db.Programas.FindAsync(id);
        if (item is null) return NotFound();

        item.CategoriaId = input.CategoriaId;
        item.TipoPrograma = input.TipoPrograma;
        item.Titulo = input.Titulo;
        item.UrlAmigable = input.UrlAmigable;
        item.Resumen = input.Resumen;
        item.DescripcionHtml = input.DescripcionHtml;
        item.TemarioJson = input.TemarioJson;
        item.DocentesJson = input.DocentesJson;
        item.Modalidad = input.Modalidad;
        item.HorasAcademicas = input.HorasAcademicas;
        item.FechaInicio = input.FechaInicio;
        item.Horario = input.Horario;
        item.Moneda = input.Moneda;
        item.PrecioRegular = input.PrecioRegular;
        item.PrecioPromo = input.PrecioPromo;
        item.ImagenPortadaUrl = input.ImagenPortadaUrl;
        item.BrochurePdfUrl = input.BrochurePdfUrl;
        item.UrlAulaVirtual = input.UrlAulaVirtual;
        item.CertificacionTexto = input.CertificacionTexto;
        item.Destacado = input.Destacado;
        item.Estado = input.Estado;
        item.Orden = input.Orden;
        item.FechaActualizacion = DateTime.Now;

        await db.SaveChangesAsync();
        return Ok(item);
    }

    [HttpDelete("programas/{id:int}")]
    public async Task<IActionResult> EliminarPrograma(int id)
    {
        var item = await db.Programas.FindAsync(id);
        if (item is null) return NotFound();
        db.Programas.Remove(item);
        await db.SaveChangesAsync();
        return Ok(new { ok = true });
    }

    // --- CATEGORÍAS ---
    [HttpGet("categorias")]
    public async Task<IActionResult> ListarCategorias() =>
        Ok(await db.Categorias.OrderBy(c => c.Orden).ToListAsync());

    [HttpPost("categorias")]
    public async Task<IActionResult> CrearCategoria([FromBody] Categoria c)
    {
        db.Categorias.Add(c);
        await db.SaveChangesAsync();
        return Ok(c);
    }

    [HttpPut("categorias/{id:int}")]
    public async Task<IActionResult> ActualizarCategoria(int id, [FromBody] Categoria input)
    {
        var item = await db.Categorias.FindAsync(id);
        if (item is null) return NotFound();
        item.Nombre = input.Nombre;
        item.UrlAmigable = input.UrlAmigable;
        item.Descripcion = input.Descripcion;
        item.Icono = input.Icono;
        item.Orden = input.Orden;
        item.Activo = input.Activo;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    // --- CERTIFICADOS ---
    [HttpGet("certificados")]
    public async Task<IActionResult> ListarCertificados() =>
        Ok(await db.Certificados.OrderByDescending(c => c.CertificadoId).Take(200).ToListAsync());

    [HttpPost("certificados")]
    public async Task<IActionResult> CrearCertificado([FromBody] Certificado c)
    {
        c.CodigoQr = Guid.NewGuid();
        c.FechaCreacion = DateTime.Now;
        db.Certificados.Add(c);
        await db.SaveChangesAsync();
        return Ok(c);
    }

    [HttpPut("certificados/{id:long}")]
    public async Task<IActionResult> ActualizarCertificado(long id, [FromBody] Certificado input)
    {
        var item = await db.Certificados.FindAsync(id);
        if (item is null) return NotFound();
        item.Estado = input.Estado;
        item.NombreCompleto = input.NombreCompleto;
        item.NumeroDocumento = input.NumeroDocumento;
        item.NombrePrograma = input.NombrePrograma;
        item.HorasAcademicas = input.HorasAcademicas;
        item.NotaFinal = input.NotaFinal;
        item.ArchivoPdfUrl = input.ArchivoPdfUrl;
        item.Observaciones = input.Observaciones;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    // --- INTERESADOS ---
    [HttpGet("interesados")]
    public async Task<IActionResult> ListarInteresados() =>
        Ok(await db.Interesados.Include(i => i.Programa).OrderByDescending(i => i.FechaCreacion).Take(200).ToListAsync());

    [HttpPut("interesados/{id:long}")]
    public async Task<IActionResult> ActualizarInteresado(long id, [FromBody] Interesado input)
    {
        var item = await db.Interesados.FindAsync(id);
        if (item is null) return NotFound();
        item.Estado = input.Estado;
        item.NotasInternas = input.NotasInternas;
        item.FechaActualizacion = DateTime.Now;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    // --- MENÚS ---
    [HttpGet("menus")]
    public async Task<IActionResult> ListarMenus() =>
        Ok(await db.Menus.OrderBy(m => m.Ubicacion).ThenBy(m => m.Orden).ToListAsync());

    [HttpPost("menus")]
    public async Task<IActionResult> CrearMenu([FromBody] Menu m)
    {
        db.Menus.Add(m);
        await db.SaveChangesAsync();
        return Ok(m);
    }

    [HttpPut("menus/{id:int}")]
    public async Task<IActionResult> ActualizarMenu(int id, [FromBody] Menu input)
    {
        var item = await db.Menus.FindAsync(id);
        if (item is null) return NotFound();
        item.Ubicacion = input.Ubicacion;
        item.Texto = input.Texto;
        item.Url = input.Url;
        item.AbrirNuevaPestana = input.AbrirNuevaPestana;
        item.Orden = input.Orden;
        item.Activo = input.Activo;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    [HttpDelete("menus/{id:int}")]
    public async Task<IActionResult> EliminarMenu(int id)
    {
        var item = await db.Menus.FindAsync(id);
        if (item is null) return NotFound();
        db.Menus.Remove(item);
        await db.SaveChangesAsync();
        return Ok(new { ok = true });
    }

    // --- ANUNCIOS PORTADA ---
    [HttpGet("anuncios")]
    public async Task<IActionResult> ListarAnuncios() =>
        Ok(await db.AnunciosPortada.OrderBy(a => a.Orden).ToListAsync());

    [HttpPost("anuncios")]
    public async Task<IActionResult> CrearAnuncio([FromBody] AnuncioPortada a)
    {
        db.AnunciosPortada.Add(a);
        await db.SaveChangesAsync();
        return Ok(a);
    }

    [HttpPut("anuncios/{id:int}")]
    public async Task<IActionResult> ActualizarAnuncio(int id, [FromBody] AnuncioPortada input)
    {
        var item = await db.AnunciosPortada.FindAsync(id);
        if (item is null) return NotFound();
        item.Titulo = input.Titulo;
        item.Subtitulo = input.Subtitulo;
        item.ImagenEscritorioUrl = input.ImagenEscritorioUrl;
        item.ImagenMovilUrl = input.ImagenMovilUrl;
        item.TextoBoton = input.TextoBoton;
        item.UrlBoton = input.UrlBoton;
        item.Orden = input.Orden;
        item.Activo = input.Activo;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    // --- PÁGINAS ---
    [HttpGet("paginas")]
    public async Task<IActionResult> ListarPaginas() =>
        Ok(await db.Paginas.OrderBy(p => p.UrlAmigable).ToListAsync());

    [HttpPost("paginas")]
    public async Task<IActionResult> CrearPagina([FromBody] Pagina p)
    {
        p.FechaActualizacion = DateTime.Now;
        db.Paginas.Add(p);
        await db.SaveChangesAsync();
        return Ok(p);
    }

    [HttpPut("paginas/{id:int}")]
    public async Task<IActionResult> ActualizarPagina(int id, [FromBody] Pagina input)
    {
        var item = await db.Paginas.FindAsync(id);
        if (item is null) return NotFound();
        item.UrlAmigable = input.UrlAmigable;
        item.Titulo = input.Titulo;
        item.ContenidoHtml = input.ContenidoHtml;
        item.DatosExtraJson = input.DatosExtraJson;
        item.TituloBuscador = input.TituloBuscador;
        item.DescripcionBuscador = input.DescripcionBuscador;
        item.UsarEnAsistente = input.UsarEnAsistente;
        item.Activo = input.Activo;
        item.FechaActualizacion = DateTime.Now;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    // --- CONFIGURACIÓN ---
    [HttpGet("configuracion")]
    public async Task<IActionResult> ListarConfiguracion() =>
        Ok(await db.ConfiguracionSitio.OrderBy(c => c.Grupo).ThenBy(c => c.Clave).ToListAsync());

    [HttpPut("configuracion/{id:int}")]
    public async Task<IActionResult> ActualizarConfiguracion(int id, [FromBody] ConfiguracionSitio input)
    {
        var item = await db.ConfiguracionSitio.FindAsync(id);
        if (item is null) return NotFound();
        item.Valor = input.Valor;
        item.VisibleAlPublico = input.VisibleAlPublico;
        item.FechaActualizacion = DateTime.Now;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    // --- LIBRO DE RECLAMACIONES ---
    [HttpGet("libro-reclamaciones")]
    public async Task<IActionResult> ListarReclamos() =>
        Ok(await db.LibroReclamaciones.OrderByDescending(r => r.FechaCreacion).ToListAsync());

    [HttpPut("libro-reclamaciones/{id:long}")]
    public async Task<IActionResult> ResponderReclamo(long id, [FromBody] LibroReclamo input)
    {
        var item = await db.LibroReclamaciones.FindAsync(id);
        if (item is null) return NotFound();
        item.Estado = input.Estado;
        item.RespuestaProveedor = input.RespuestaProveedor;
        item.FechaRespuesta = DateTime.Now;
        await db.SaveChangesAsync();
        return Ok(item);
    }

    // --- ÓRDENES DE PAGO ---
    [HttpGet("ordenes-pago")]
    public async Task<IActionResult> ListarOrdenes() =>
        Ok(await db.OrdenesPago.Include(o => o.Programa).OrderByDescending(o => o.FechaCreacion).ToListAsync());

    // --- CONVERSACIONES CHATBOT ---
    [HttpGet("chatbot")]
    public async Task<IActionResult> ListarChatbot() =>
        Ok(await db.ConversacionesChatbot.OrderByDescending(c => c.Fecha).Take(200).ToListAsync());
}

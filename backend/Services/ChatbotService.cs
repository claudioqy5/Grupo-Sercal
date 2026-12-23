using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using GrupoSercal.Api.Data;
using GrupoSercal.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GrupoSercal.Api.Services;

public record ChatbotRespuesta(
    Guid CodigoSesion,
    string Respuesta,
    string Intencion,
    int? ProgramaSugeridoId,
    string? ProgramaSugeridoUrl);

public class ChatbotService(
    GrupoSercalContext db,
    IConfiguration config,
    IHttpClientFactory httpClientFactory)
{
    public async Task<ChatbotRespuesta> ResponderAsync(Guid? codigoSesion, string mensajeUsuario)
    {
        var sesion = codigoSesion ?? Guid.NewGuid();
        var texto = (mensajeUsuario ?? string.Empty).Trim();
        var lower = Normalizar(texto);

        db.ConversacionesChatbot.Add(new ConversacionChatbot
        {
            CodigoSesion = sesion,
            Remitente = "Usuario",
            Mensaje = texto,
            Fecha = DateTime.Now
        });

        var programas = await db.Programas
            .Include(p => p.Categoria)
            .Where(p => p.Estado == "Publicado")
            .OrderByDescending(p => p.Destacado)
            .ThenBy(p => p.Orden)
            .ToListAsync();

        var configuraciones = await db.ConfiguracionSitio
            .Where(c => c.VisibleAlPublico)
            .ToDictionaryAsync(c => c.Clave, c => c.Valor ?? string.Empty);

        var paginasConocimiento = await db.Paginas
            .Where(p => p.Activo && p.UsarEnAsistente)
            .ToListAsync();

        var (intencion, respuesta, programaSugerido) = GenerarRespuestaLocal(lower, texto, programas, configuraciones, paginasConocimiento);

        // Si el usuario configuró un proveedor IA externo (ej. OpenAI), enriquecemos la respuesta con contexto real de SQL Server
        var provider = config["Chatbot:Provider"] ?? "Local";
        var apiKey = config["Chatbot:ApiKey"];
        if (string.Equals(provider, "OpenAI", StringComparison.OrdinalIgnoreCase) && !string.IsNullOrWhiteSpace(apiKey))
        {
            var iaRespuesta = await ConsultarOpenAiAsync(texto, programas, configuraciones, paginasConocimiento, apiKey);
            if (!string.IsNullOrWhiteSpace(iaRespuesta))
                respuesta = iaRespuesta;
        }

        db.ConversacionesChatbot.Add(new ConversacionChatbot
        {
            CodigoSesion = sesion,
            ProgramaSugeridoId = programaSugerido?.ProgramaId,
            Remitente = "Asistente",
            Mensaje = respuesta,
            Intencion = intencion,
            Fecha = DateTime.Now
        });

        await db.SaveChangesAsync();

        return new ChatbotRespuesta(
            sesion,
            respuesta,
            intencion,
            programaSugerido?.ProgramaId,
            programaSugerido is null ? null : $"/programas/{programaSugerido.UrlAmigable}"
        );
    }

    private static (string Intencion, string Respuesta, Programa? Programa) GenerarRespuestaLocal(
        string lower,
        string original,
        List<Programa> programas,
        Dictionary<string, string> cfg,
        List<Pagina> paginas)
    {
        var whatsapp = cfg.GetValueOrDefault("WHATSAPP", "+51997099683");
        var aulaVirtual = cfg.GetValueOrDefault("AULA_VIRTUAL_URL", "https://gruposercal.edu.pe/");

        // 1. Verificar certificado
        if (ContieneAlguno(lower, "certificado", "validar", "verificar", "codigo", "dni", "constancia"))
        {
            return ("certificado",
                "Puedes verificar la autenticidad de tu certificado en línea desde la sección **Verificar Certificado** (`/verificar-certificado`) ingresando tu número de **DNI** o **código de verificación**. ¿Necesitas ayuda con algún código en específico?",
                null);
        }

        // 2. Aula virtual (Moodle)
        if (ContieneAlguno(lower, "aula virtual", "moodle", "ingresar", "clases", "campus", "plataforma", "acceder"))
        {
            return ("aula_virtual",
                $"El **Aula Virtual** sigue funcionando normalmente. Puedes ingresar directamente aquí: {aulaVirtual}. Si olvidaste tus credenciales, escríbenos por WhatsApp al {whatsapp}.",
                null);
        }

        // 3. Libro de reclamaciones / contacto
        if (ContieneAlguno(lower, "reclamo", "queja", "libro"))
        {
            return ("reclamaciones",
                "Contamos con nuestro **Libro de Reclamaciones** virtual en `/libro-reclamaciones`, donde recibirás un código de seguimiento para tu registro.",
                null);
        }

        if (ContieneAlguno(lower, "whatsapp", "telefono", "celular", "correo", "contacto", "asesor", "humano"))
        {
            var correo = cfg.GetValueOrDefault("CORREO_CONTACTO", "contacto@gruposercal.edu.pe");
            return ("contacto",
                $"Puedes comunicarte con un asesor de **Grupo Sercal** por WhatsApp al **{whatsapp}** o al correo **{correo}**. También puedes dejarnos tu solicitud en `/contacto`.",
                null);
        }

        // 4. Búsqueda de programa por palabras clave
        var tokens = lower.Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Where(t => t.Length >= 4 && !PalabrasVacias.Contains(t))
            .ToList();

        var match = programas
            .Select(p => new
            {
                Programa = p,
                Score = tokens.Count(t =>
                    Normalizar(p.Titulo).Contains(t) ||
                    Normalizar(p.Resumen ?? "").Contains(t) ||
                    Normalizar(p.Categoria?.Nombre ?? "").Contains(t) ||
                    Normalizar(p.TipoPrograma).Contains(t))
            })
            .Where(x => x.Score > 0)
            .OrderByDescending(x => x.Score)
            .FirstOrDefault()?.Programa;

        if (match is not null)
        {
            var precio = match.PrecioPromo ?? match.PrecioRegular;
            var precioTxt = precio.HasValue ? $"S/ {precio:0.00}" : "Consultar promoción";
            return ("consulta_curso",
                $"Te recomiendo **{match.Titulo}** ({match.TipoPrograma} · {match.Modalidad}).\n" +
                $"• Horas académicas: {match.HorasAcademicas?.ToString() ?? "Por confirmar"}\n" +
                $"• Inversión: **{precioTxt}**\n" +
                $"Puedes ver el temario completo y pre-inscribirte en `/programas/{match.UrlAmigable}`.",
                match);
        }

        // 5. Precio / lista de cursos
        if (ContieneAlguno(lower, "curso", "diplomado", "programa", "especializacion", "precio", "costo", "cuanto", "inscripcion", "matricula"))
        {
            var top = programas.Take(4).Select(p => $"• {p.Titulo} ({p.TipoPrograma})");
            var listado = top.Any() ? string.Join("\n", top) : "Actualmente estamos actualizando el catálogo.";
            return ("catalogo",
                $"Estos son algunos de nuestros programas destacados:\n{listado}\n\nExplora todo el catálogo en `/programas` o dime el tema que te interesa (ej. *Gestión Pública*, *Minería*, *Ofimática*).",
                programas.FirstOrDefault());
        }

        // 6. Información institucional
        if (ContieneAlguno(lower, "quienes son", "nosotros", "mision", "vision", "sercal", "donde"))
        {
            var nosotros = paginas.FirstOrDefault(p => p.UrlAmigable == "nosotros");
            if (nosotros is not null)
            {
                var limpio = Regex.Replace(nosotros.ContenidoHtml ?? "", "<.*?>", " ").Trim();
                var resumen = limpio.Length > 260 ? limpio[..260] + "..." : limpio;
                return ("nosotros",
                    string.IsNullOrWhiteSpace(resumen)
                        ? "Somos **Grupo Sercal**, institución especializada en capacitación y actualización profesional en Gestión Pública, Minería e Ingeniería y más. Conócenos en `/nosotros`."
                        : $"{resumen}\n\nMás detalles en `/nosotros`.",
                    null);
            }
        }

        // 7. Saludo / fallback
        return ("saludo",
            $"¡Hola! Soy el **Asistente Sercal** 👋. Puedo ayudarte con:\n" +
            $"• Cursos y diplomados disponibles\n" +
            $"• Precios, modalidades e inscripciones\n" +
            $"• Verificar un certificado por DNI o código\n" +
            $"• Acceso al Aula Virtual (Moodle)\n\n¿Qué te gustaría consultar?",
            null);
    }

    private async Task<string?> ConsultarOpenAiAsync(
        string mensajeUsuario,
        List<Programa> programas,
        Dictionary<string, string> cfg,
        List<Pagina> paginas,
        string apiKey)
    {
        try
        {
            var resumenProgramas = string.Join("\n", programas.Take(20).Select(p =>
                $"- {p.Titulo} ({p.TipoPrograma}, {p.Modalidad}, {p.HorasAcademicas ?? 0}h, S/{p.PrecioPromo ?? p.PrecioRegular ?? 0}, /programas/{p.UrlAmigable})"));

            var contexto = $"""
                Eres el asistente virtual oficial de GRUPO SERCAL (Perú). Responde siempre en español claro, breve y amable.
                No inventes precios ni cursos fuera del contexto.
                WhatsApp: {cfg.GetValueOrDefault("WHATSAPP", "+51997099683")}
                Aula Virtual (Moodle, no se toca): {cfg.GetValueOrDefault("AULA_VIRTUAL_URL", "https://gruposercal.edu.pe/")}
                Verificación de certificados: /verificar-certificado
                Libro de Reclamaciones: /libro-reclamaciones
                Programas activos:
                {resumenProgramas}
                Páginas informativas: {string.Join(", ", paginas.Select(p => p.Titulo))}
                """;

            var client = httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

            var payload = new
            {
                model = config["Chatbot:Model"] ?? "gpt-4o-mini",
                messages = new[]
                {
                    new { role = "system", content = contexto },
                    new { role = "user", content = mensajeUsuario }
                },
                max_tokens = 350,
                temperature = 0.4
            };

            var res = await client.PostAsync(
                "https://api.openai.com/v1/chat/completions",
                new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json"));

            if (!res.IsSuccessStatusCode) return null;

            using var doc = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
            return doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();
        }
        catch
        {
            return null;
        }
    }

    private static bool ContieneAlguno(string texto, params string[] palabras) =>
        palabras.Any(texto.Contains);

    private static string Normalizar(string input)
    {
        var lower = input.ToLowerInvariant();
        return lower
            .Replace("á", "a").Replace("é", "e").Replace("í", "i")
            .Replace("ó", "o").Replace("ú", "u").Replace("ñ", "n");
    }

    private static readonly HashSet<string> PalabrasVacias =
    [
        "para", "como", "sobre", "quiero", "tienen", "tiene", "curso", "cursos",
        "cual", "cuales", "donde", "esta", "este", "hola", "buenos", "dias", "tardes"
    ];
}

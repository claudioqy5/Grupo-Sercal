using GrupoSercal.Api.Data;
using GrupoSercal.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrupoSercal.Api.Controllers;

public record ChatbotMensajeRequest(Guid? CodigoSesion, string Mensaje);
public record ChatbotFeedbackRequest(long MensajeId, bool FueUtil);

[ApiController]
[Route("api/chatbot")]
public class ChatbotController(ChatbotService chatbotService, GrupoSercalContext db) : ControllerBase
{
    [HttpPost("mensaje")]
    public async Task<IActionResult> EnviarMensaje([FromBody] ChatbotMensajeRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Mensaje))
            return BadRequest(new { mensaje = "Escribe un mensaje." });

        var res = await chatbotService.ResponderAsync(req.CodigoSesion, req.Mensaje);
        return Ok(res);
    }

    [HttpPost("feedback")]
    public async Task<IActionResult> Feedback([FromBody] ChatbotFeedbackRequest req)
    {
        var msg = await db.ConversacionesChatbot.FirstOrDefaultAsync(m => m.MensajeId == req.MensajeId);
        if (msg is null) return NotFound();

        msg.FueUtil = req.FueUtil;
        await db.SaveChangesAsync();
        return Ok(new { ok = true });
    }
}

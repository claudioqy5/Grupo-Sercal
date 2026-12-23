using System.Security.Claims;
using GrupoSercal.Api.Data;
using GrupoSercal.Api.Models;
using GrupoSercal.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrupoSercal.Api.Controllers;

public record LoginRequest(string Correo, string Clave);
public record SetupAdminRequest(string NombreCompleto, string Correo, string Clave);

[ApiController]
[Route("api/auth")]
public class AuthController(GrupoSercalContext db, JwtService jwtService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var usuario = await db.Usuarios
            .FirstOrDefaultAsync(u => u.Correo == req.Correo.Trim().ToLower() && u.Activo);

        if (usuario is null || !BCrypt.Net.BCrypt.Verify(req.Clave, usuario.ClaveCifrada))
            return Unauthorized(new { mensaje = "Correo o contraseña incorrectos." });

        usuario.UltimoAcceso = DateTime.Now;
        await db.SaveChangesAsync();

        var token = jwtService.GenerarToken(usuario);
        return Ok(new
        {
            token,
            usuario = new
            {
                usuario.UsuarioId,
                usuario.NombreCompleto,
                usuario.Correo,
                usuario.Rol
            }
        });
    }

    // Solo funciona cuando aún no existe ningún usuario en la BD
    [HttpPost("setup-admin")]
    public async Task<IActionResult> SetupAdmin([FromBody] SetupAdminRequest req)
    {
        if (await db.Usuarios.AnyAsync())
            return BadRequest(new { mensaje = "Ya existe al menos un usuario registrado." });

        if (string.IsNullOrWhiteSpace(req.Correo) || string.IsNullOrWhiteSpace(req.Clave) || req.Clave.Length < 6)
            return BadRequest(new { mensaje = "Ingresa un correo válido y una clave de al menos 6 caracteres." });

        var admin = new Usuario
        {
            NombreCompleto = req.NombreCompleto.Trim(),
            Correo = req.Correo.Trim().ToLower(),
            ClaveCifrada = BCrypt.Net.BCrypt.HashPassword(req.Clave),
            Rol = "Administrador",
            Activo = true
        };

        db.Usuarios.Add(admin);
        await db.SaveChangesAsync();

        return Ok(new { mensaje = "Administrador inicial creado.", admin.UsuarioId, admin.Correo });
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        return Ok(new
        {
            usuarioId = User.FindFirstValue(ClaimTypes.NameIdentifier),
            nombreCompleto = User.FindFirstValue(ClaimTypes.Name),
            correo = User.FindFirstValue(ClaimTypes.Email),
            rol = User.FindFirstValue(ClaimTypes.Role)
        });
    }
}

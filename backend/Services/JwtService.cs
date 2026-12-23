using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using GrupoSercal.Api.Models;
using Microsoft.IdentityModel.Tokens;

namespace GrupoSercal.Api.Services;

public class JwtService(IConfiguration config)
{
    public string GenerarToken(Usuario usuario)
    {
        var key = config["Jwt:Key"] ?? throw new InvalidOperationException("Falta Jwt:Key en appsettings.json");
        var issuer = config["Jwt:Issuer"] ?? "GrupoSercal.Api";
        var audience = config["Jwt:Audience"] ?? "GrupoSercal.Web";
        var minutes = int.TryParse(config["Jwt:ExpirationMinutes"], out var m) ? m : 480;

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, usuario.UsuarioId.ToString()),
            new Claim(ClaimTypes.Name, usuario.NombreCompleto),
            new Claim(ClaimTypes.Email, usuario.Correo),
            new Claim(ClaimTypes.Role, usuario.Rol)
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(minutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

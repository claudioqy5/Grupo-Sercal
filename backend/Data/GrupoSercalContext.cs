using GrupoSercal.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GrupoSercal.Api.Data;

public class GrupoSercalContext(DbContextOptions<GrupoSercalContext> options) : DbContext(options)
{
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<ConfiguracionSitio> ConfiguracionSitio => Set<ConfiguracionSitio>();
    public DbSet<Menu> Menus => Set<Menu>();
    public DbSet<AnuncioPortada> AnunciosPortada => Set<AnuncioPortada>();
    public DbSet<Pagina> Paginas => Set<Pagina>();
    public DbSet<Categoria> Categorias => Set<Categoria>();
    public DbSet<Programa> Programas => Set<Programa>();
    public DbSet<Certificado> Certificados => Set<Certificado>();
    public DbSet<Interesado> Interesados => Set<Interesado>();
    public DbSet<LibroReclamo> LibroReclamaciones => Set<LibroReclamo>();
    public DbSet<OrdenPago> OrdenesPago => Set<OrdenPago>();
    public DbSet<ConversacionChatbot> ConversacionesChatbot => Set<ConversacionChatbot>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Usuario>(e =>
        {
            e.ToTable("Usuarios", "dbo");
            e.HasKey(x => x.UsuarioId);
            e.HasIndex(x => x.Correo).IsUnique();
        });

        modelBuilder.Entity<ConfiguracionSitio>(e =>
        {
            e.ToTable("ConfiguracionSitio", "dbo");
            e.HasKey(x => x.ConfiguracionId);
            e.HasIndex(x => x.Clave).IsUnique();
        });

        modelBuilder.Entity<Menu>(e =>
        {
            e.ToTable("Menus", "dbo");
            e.HasKey(x => x.MenuId);
            e.HasOne<Menu>().WithMany().HasForeignKey(x => x.MenuPadreId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<AnuncioPortada>(e =>
        {
            e.ToTable("AnunciosPortada", "dbo");
            e.HasKey(x => x.AnuncioId);
        });

        modelBuilder.Entity<Pagina>(e =>
        {
            e.ToTable("Paginas", "dbo");
            e.HasKey(x => x.PaginaId);
            e.HasIndex(x => x.UrlAmigable).IsUnique();
        });

        modelBuilder.Entity<Categoria>(e =>
        {
            e.ToTable("Categorias", "dbo");
            e.HasKey(x => x.CategoriaId);
            e.HasIndex(x => x.UrlAmigable).IsUnique();
        });

        modelBuilder.Entity<Programa>(e =>
        {
            e.ToTable("Programas", "dbo");
            e.HasKey(x => x.ProgramaId);
            e.HasIndex(x => x.UrlAmigable).IsUnique();
            e.Property(x => x.PrecioRegular).HasColumnType("decimal(10,2)");
            e.Property(x => x.PrecioPromo).HasColumnType("decimal(10,2)");
            e.HasOne(x => x.Categoria).WithMany(c => c.Programas).HasForeignKey(x => x.CategoriaId);
        });

        modelBuilder.Entity<Certificado>(e =>
        {
            e.ToTable("Certificados", "dbo");
            e.HasKey(x => x.CertificadoId);
            e.HasIndex(x => x.CodigoVerificacion).IsUnique();
            e.Property(x => x.NotaFinal).HasColumnType("decimal(5,2)");
            e.HasOne(x => x.Programa).WithMany().HasForeignKey(x => x.ProgramaId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Interesado>(e =>
        {
            e.ToTable("Interesados", "dbo");
            e.HasKey(x => x.InteresadoId);
            e.HasOne(x => x.Programa).WithMany().HasForeignKey(x => x.ProgramaId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne(x => x.UsuarioAsignado).WithMany().HasForeignKey(x => x.UsuarioAsignadoId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<LibroReclamo>(e =>
        {
            e.ToTable("LibroReclamaciones", "dbo");
            e.HasKey(x => x.ReclamoId);
            e.HasIndex(x => x.CodigoSeguimiento).IsUnique();
            e.Property(x => x.MontoReclamado).HasColumnType("decimal(10,2)");
            e.HasOne(x => x.UsuarioResponsable).WithMany().HasForeignKey(x => x.UsuarioResponsableId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<OrdenPago>(e =>
        {
            e.ToTable("OrdenesPago", "dbo");
            e.HasKey(x => x.OrdenPagoId);
            e.HasIndex(x => x.CodigoOrden).IsUnique();
            e.Property(x => x.Subtotal).HasColumnType("decimal(10,2)");
            e.Property(x => x.Descuento).HasColumnType("decimal(10,2)");
            e.Property(x => x.Total).HasColumnType("decimal(10,2)");
            e.HasOne(x => x.Programa).WithMany().HasForeignKey(x => x.ProgramaId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne(x => x.Interesado).WithMany().HasForeignKey(x => x.InteresadoId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ConversacionChatbot>(e =>
        {
            e.ToTable("ConversacionesChatbot", "dbo");
            e.HasKey(x => x.MensajeId);
            e.HasOne(x => x.Interesado).WithMany().HasForeignKey(x => x.InteresadoId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne(x => x.ProgramaSugerido).WithMany().HasForeignKey(x => x.ProgramaSugeridoId).OnDelete(DeleteBehavior.NoAction);
        });
    }
}

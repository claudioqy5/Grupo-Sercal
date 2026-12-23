-- ============================================================================
-- PROYECTO: Sistema Web 100% Administrable - GRUPO SERCAL
-- MOTOR:    SQL Server 2019+ / 2022 / 2025
-- VERSIÓN:  Final (12 tablas en español claro)
-- ============================================================================

USE master;
GO

-- ADVERTENCIA: Elimina la base anterior para crearla limpia desde cero
IF DB_ID(N'GrupoSercalDB') IS NOT NULL
BEGIN
    ALTER DATABASE GrupoSercalDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE GrupoSercalDB;
END
GO

CREATE DATABASE GrupoSercalDB
COLLATE Modern_Spanish_CI_AS;
GO

USE GrupoSercalDB;
GO

-- ============================================================================
-- 1. USUARIOS DEL PANEL ADMINISTRATIVO
-- ============================================================================
CREATE TABLE dbo.Usuarios (
    UsuarioId           INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    NombreCompleto      NVARCHAR(150) NOT NULL,
    Correo              NVARCHAR(150) NOT NULL UNIQUE,
    ClaveCifrada        NVARCHAR(500) NOT NULL,
    Rol                 NVARCHAR(30)  NOT NULL DEFAULT N'Editor', -- Administrador | Editor | Soporte
    Telefono            NVARCHAR(30)  NULL,
    Activo              BIT           NOT NULL DEFAULT 1,
    UltimoAcceso        DATETIME2(0)  NULL,
    FechaCreacion       DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME()
);
GO

-- ============================================================================
-- 2. CONFIGURACIÓN GENERAL DEL SITIO
-- ============================================================================
CREATE TABLE dbo.ConfiguracionSitio (
    ConfiguracionId     INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    Clave               NVARCHAR(100) NOT NULL UNIQUE, -- Ej: WHATSAPP, AULA_VIRTUAL_URL
    Valor               NVARCHAR(MAX) NULL,
    Grupo               NVARCHAR(50)  NOT NULL DEFAULT N'General', -- General | Contacto | Redes | Asistente
    Descripcion         NVARCHAR(250) NULL,
    VisibleAlPublico    BIT           NOT NULL DEFAULT 1,
    FechaActualizacion  DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME()
);
GO

-- ============================================================================
-- 3. MENÚS DE NAVEGACIÓN (ENCABEZADO Y PIE DE PÁGINA)
-- ============================================================================
CREATE TABLE dbo.Menus (
    MenuId              INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    MenuPadreId         INT           NULL,
    Ubicacion           NVARCHAR(20)  NOT NULL DEFAULT N'Encabezado', -- Encabezado | PieDePagina
    Texto               NVARCHAR(100) NOT NULL,
    Url                 NVARCHAR(300) NOT NULL,
    AbrirNuevaPestana   BIT           NOT NULL DEFAULT 0,
    Orden               INT           NOT NULL DEFAULT 0,
    Activo              BIT           NOT NULL DEFAULT 1,
    CONSTRAINT FK_Menus_MenuPadre FOREIGN KEY (MenuPadreId) REFERENCES dbo.Menus(MenuId)
);
GO

-- ============================================================================
-- 4. ANUNCIOS / PORTADAS PRINCIPALES DEL INICIO
-- ============================================================================
CREATE TABLE dbo.AnunciosPortada (
    AnuncioId           INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    Titulo              NVARCHAR(180) NOT NULL,
    Subtitulo           NVARCHAR(350) NULL,
    ImagenEscritorioUrl NVARCHAR(500) NOT NULL,
    ImagenMovilUrl      NVARCHAR(500) NULL,
    TextoBoton          NVARCHAR(80)  NULL,
    UrlBoton            NVARCHAR(400) NULL,
    Orden               INT           NOT NULL DEFAULT 0,
    Activo              BIT           NOT NULL DEFAULT 1,
    FechaCreacion       DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME()
);
GO

-- ============================================================================
-- 5. PÁGINAS Y SECCIONES ADMINISTRABLES
--    (Nosotros, Términos, Convenios, Testimonios, Preguntas Frecuentes)
-- ============================================================================
CREATE TABLE dbo.Paginas (
    PaginaId            INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    UrlAmigable         NVARCHAR(120) NOT NULL UNIQUE, -- nosotros, inicio-metricas, convenios, preguntas-frecuentes
    Titulo              NVARCHAR(180) NOT NULL,
    ContenidoHtml       NVARCHAR(MAX) NULL, -- Texto editorial (no HTML completo)
    DatosExtraJson      NVARCHAR(MAX) NULL, -- Listas en JSON (métricas, convenios, testimonios, FAQ)
    TituloBuscador      NVARCHAR(180) NULL, -- SEO
    DescripcionBuscador NVARCHAR(320) NULL, -- SEO
    UsarEnAsistente     BIT           NOT NULL DEFAULT 1, -- Alimenta al chatbot inteligente
    Activo              BIT           NOT NULL DEFAULT 1,
    FechaActualizacion  DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME()
);
GO

-- ============================================================================
-- 6. CATEGORÍAS DE PROGRAMAS
-- ============================================================================
CREATE TABLE dbo.Categorias (
    CategoriaId         INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    Nombre              NVARCHAR(120) NOT NULL,
    UrlAmigable         NVARCHAR(120) NOT NULL UNIQUE, -- gestion-publica, mineria-ingenieria
    Descripcion         NVARCHAR(350) NULL,
    Icono               NVARCHAR(80)  NULL,
    Orden               INT           NOT NULL DEFAULT 0,
    Activo              BIT           NOT NULL DEFAULT 1
);
GO

-- ============================================================================
-- 7. PROGRAMAS ACADÉMICOS (CURSOS, DIPLOMADOS, ESPECIALIZACIONES)
-- ============================================================================
CREATE TABLE dbo.Programas (
    ProgramaId          INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    CategoriaId         INT           NOT NULL,
    TipoPrograma        NVARCHAR(40)  NOT NULL, -- Curso | Diplomado | Especializacion | Taller
    Titulo              NVARCHAR(220) NOT NULL,
    UrlAmigable         NVARCHAR(220) NOT NULL UNIQUE,
    Resumen             NVARCHAR(500) NULL,
    DescripcionHtml     NVARCHAR(MAX) NULL,
    TemarioJson         NVARCHAR(MAX) NULL, -- Módulos y temas en JSON
    DocentesJson        NVARCHAR(MAX) NULL, -- Docente(s) en JSON
    Modalidad           NVARCHAR(40)  NOT NULL DEFAULT N'Virtual', -- Virtual | En Vivo | Presencial | Híbrido
    HorasAcademicas     INT           NULL,
    FechaInicio         DATE          NULL,
    Horario             NVARCHAR(150) NULL,
    Moneda              CHAR(3)       NOT NULL DEFAULT 'PEN',
    PrecioRegular       DECIMAL(10,2) NULL,
    PrecioPromo         DECIMAL(10,2) NULL,
    ImagenPortadaUrl    NVARCHAR(500) NULL,
    BrochurePdfUrl      NVARCHAR(500) NULL,
    UrlAulaVirtual      NVARCHAR(500) NULL, -- Enlace opcional al curso en Moodle
    CertificacionTexto  NVARCHAR(250) NULL,
    Destacado           BIT           NOT NULL DEFAULT 0,
    Estado              NVARCHAR(20)  NOT NULL DEFAULT N'Publicado', -- Borrador | Publicado | Archivado
    Orden               INT           NOT NULL DEFAULT 0,
    FechaCreacion       DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME(),
    FechaActualizacion  DATETIME2(0)  NULL,
    CONSTRAINT FK_Programas_Categorias FOREIGN KEY (CategoriaId) REFERENCES dbo.Categorias(CategoriaId)
);
GO

CREATE INDEX IX_Programas_Categoria_Estado ON dbo.Programas (CategoriaId, Estado, Destacado);
GO

-- ============================================================================
-- 8. CERTIFICADOS Y VERIFICACIÓN EN LÍNEA
-- ============================================================================
CREATE TABLE dbo.Certificados (
    CertificadoId       BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    ProgramaId          INT           NULL, -- Puede ser NULL para certificados antiguos
    CodigoVerificacion  NVARCHAR(60)  NOT NULL UNIQUE,
    TipoDocumento       NVARCHAR(20)  NOT NULL DEFAULT N'DNI', -- DNI | CE | Pasaporte
    NumeroDocumento     NVARCHAR(25)  NOT NULL,
    NombreCompleto      NVARCHAR(200) NOT NULL,
    Correo              NVARCHAR(150) NULL,
    NombrePrograma      NVARCHAR(250) NOT NULL, -- Nombre exacto impreso en el certificado
    TipoCertificado     NVARCHAR(50)  NULL,     -- Curso | Diplomado | Especializacion
    HorasAcademicas     INT           NULL,
    NotaFinal           DECIMAL(5,2)  NULL,
    FechaEmision        DATE          NOT NULL,
    ArchivoPdfUrl       NVARCHAR(500) NULL,
    CodigoQr            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    Estado              NVARCHAR(20)  NOT NULL DEFAULT N'Vigente', -- Vigente | Revocado | Anulado
    Observaciones       NVARCHAR(500) NULL,
    FechaCreacion       DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_Certificados_Programas FOREIGN KEY (ProgramaId) REFERENCES dbo.Programas(ProgramaId)
);
GO

CREATE INDEX IX_Certificados_NumeroDocumento ON dbo.Certificados (NumeroDocumento);
CREATE INDEX IX_Certificados_CodigoQr        ON dbo.Certificados (CodigoQr);
GO

-- ============================================================================
-- 9. INTERESADOS, CONSULTAS Y POSTULACIONES (TRABAJA CON NOSOTROS)
-- ============================================================================
CREATE TABLE dbo.Interesados (
    InteresadoId        BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    ProgramaId          INT           NULL,
    UsuarioAsignadoId   INT           NULL,
    TipoSolicitud       NVARCHAR(30)  NOT NULL DEFAULT N'Inscripcion', -- Inscripcion | Contacto | Postulacion | Asistente
    NombreCompleto      NVARCHAR(180) NOT NULL,
    Correo              NVARCHAR(150) NULL,
    Telefono            NVARCHAR(30)  NULL,
    NumeroDocumento     NVARCHAR(25)  NULL,
    Especialidad        NVARCHAR(150) NULL,
    ArchivoCvUrl        NVARCHAR(500) NULL,
    Mensaje             NVARCHAR(1000) NULL,
    Estado              NVARCHAR(25)  NOT NULL DEFAULT N'Nuevo', -- Nuevo | Contactado | Matriculado | Descartado
    NotasInternas       NVARCHAR(1000) NULL,
    FechaCreacion       DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME(),
    FechaActualizacion  DATETIME2(0)  NULL,
    CONSTRAINT FK_Interesados_Programas FOREIGN KEY (ProgramaId) REFERENCES dbo.Programas(ProgramaId),
    CONSTRAINT FK_Interesados_Usuarios  FOREIGN KEY (UsuarioAsignadoId) REFERENCES dbo.Usuarios(UsuarioId)
);
GO

CREATE INDEX IX_Interesados_Estado_Fecha ON dbo.Interesados (Estado, FechaCreacion DESC);
GO

-- ============================================================================
-- 10. LIBRO DE RECLAMACIONES (PERÚ)
-- ============================================================================
CREATE TABLE dbo.LibroReclamaciones (
    ReclamoId           BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    UsuarioResponsableId INT          NULL,
    CodigoSeguimiento   NVARCHAR(30)  NOT NULL UNIQUE, -- Ej: LR-2026-00001
    TipoDocumento       NVARCHAR(20)  NOT NULL DEFAULT N'DNI',
    NumeroDocumento     NVARCHAR(25)  NOT NULL,
    NombreCompleto      NVARCHAR(200) NOT NULL,
    EsMenorEdad         BIT           NOT NULL DEFAULT 0,
    NombreApoderado     NVARCHAR(200) NULL,
    Correo              NVARCHAR(150) NOT NULL,
    Telefono            NVARCHAR(30)  NOT NULL,
    Direccion           NVARCHAR(300) NOT NULL,
    TipoBien            NVARCHAR(20)  NOT NULL, -- Servicio | Producto
    MontoReclamado      DECIMAL(10,2) NULL,
    TipoRegistro        NVARCHAR(20)  NOT NULL, -- Reclamo | Queja
    Detalle             NVARCHAR(MAX) NOT NULL,
    PedidoConsumidor    NVARCHAR(MAX) NOT NULL,
    Estado              NVARCHAR(25)  NOT NULL DEFAULT N'Pendiente', -- Pendiente | EnProceso | Respondido | Cerrado
    RespuestaProveedor  NVARCHAR(MAX) NULL,
    FechaRespuesta      DATETIME2(0)  NULL,
    FechaCreacion       DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_LibroReclamaciones_Usuarios FOREIGN KEY (UsuarioResponsableId) REFERENCES dbo.Usuarios(UsuarioId)
);
GO

-- ============================================================================
-- 11. ÓRDENES DE PAGO (LISTO PARA LA PASARELA QUE SE DEFINA DESPUÉS)
-- ============================================================================
CREATE TABLE dbo.OrdenesPago (
    OrdenPagoId         BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    ProgramaId          INT           NOT NULL,
    InteresadoId        BIGINT        NULL,
    CodigoOrden         NVARCHAR(40)  NOT NULL UNIQUE, -- Ej: ORD-2026-00001
    ClienteNombre       NVARCHAR(180) NOT NULL,
    ClienteCorreo       NVARCHAR(150) NOT NULL,
    ClienteTelefono     NVARCHAR(30)  NULL,
    ClienteDocumento    NVARCHAR(25)  NULL,
    Moneda              CHAR(3)       NOT NULL DEFAULT 'PEN',
    Subtotal            DECIMAL(10,2) NOT NULL,
    Descuento           DECIMAL(10,2) NOT NULL DEFAULT 0,
    Total               DECIMAL(10,2) NOT NULL,
    PasarelaPago        NVARCHAR(40)  NULL, -- Futuro: Culqi | Niubiz | MercadoPago | Izipay
    CodigoTransaccion   NVARCHAR(150) NULL,
    RespuestaPasarelaJson NVARCHAR(MAX) NULL,
    Estado              NVARCHAR(25)  NOT NULL DEFAULT N'Pendiente', -- Pendiente | Pagado | Fallido | Reembolsado | Cancelado
    FechaPago           DATETIME2(0)  NULL,
    FechaCreacion       DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_OrdenesPago_Programas   FOREIGN KEY (ProgramaId) REFERENCES dbo.Programas(ProgramaId),
    CONSTRAINT FK_OrdenesPago_Interesados FOREIGN KEY (InteresadoId) REFERENCES dbo.Interesados(InteresadoId)
);
GO

-- ============================================================================
-- 12. CONVERSACIONES DEL ASISTENTE INTELIGENTE (CHATBOT)
-- ============================================================================
CREATE TABLE dbo.ConversacionesChatbot (
    MensajeId           BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    CodigoSesion        UNIQUEIDENTIFIER NOT NULL,
    InteresadoId        BIGINT        NULL,
    ProgramaSugeridoId  INT           NULL,
    Remitente           NVARCHAR(20)  NOT NULL, -- Usuario | Asistente
    Mensaje             NVARCHAR(MAX) NOT NULL,
    Intencion           NVARCHAR(80)  NULL,
    FueUtil             BIT           NULL,
    Fecha               DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_Conversaciones_Interesados FOREIGN KEY (InteresadoId) REFERENCES dbo.Interesados(InteresadoId),
    CONSTRAINT FK_Conversaciones_Programas   FOREIGN KEY (ProgramaSugeridoId) REFERENCES dbo.Programas(ProgramaId)
);
GO

CREATE INDEX IX_Conversaciones_Sesion ON dbo.ConversacionesChatbot (CodigoSesion, Fecha);
GO

-- ============================================================================
-- DATOS INICIALES MÍNIMOS
-- ============================================================================
INSERT INTO dbo.ConfiguracionSitio (Clave, Valor, Grupo, Descripcion) VALUES
(N'NOMBRE_SITIO',     N'GRUPO SERCAL',                N'General',   N'Nombre comercial de la institución'),
(N'WHATSAPP',         N'+51997099683',                N'Contacto',  N'Número de WhatsApp para consultas'),
(N'CORREO_CONTACTO',  N'contacto@gruposercal.edu.pe', N'Contacto',  N'Correo oficial de contacto'),
(N'AULA_VIRTUAL_URL', N'https://gruposercal.edu.pe/', N'General',   N'Enlace externo al Aula Virtual (Moodle)'),
(N'ASISTENTE_ACTIVO', N'1',                           N'Asistente', N'1 = mostrar chatbot en la web'),
(N'ASISTENTE_NOMBRE', N'Asistente Sercal',            N'Asistente', N'Nombre visible del chatbot'),
(N'PAGOS_ACTIVOS',    N'0',                           N'General',   N'0 = solo pre-inscripción, 1 = pasarela activa');

INSERT INTO dbo.Menus (Ubicacion, Texto, Url, AbrirNuevaPestana, Orden) VALUES
(N'Encabezado', N'Inicio',                N'/',                      0, 1),
(N'Encabezado', N'Programas',             N'/programas',             0, 2),
(N'Encabezado', N'Verificar Certificado', N'/verificar-certificado', 0, 3),
(N'Encabezado', N'Nosotros',              N'/nosotros',              0, 4),
(N'Encabezado', N'Contacto',              N'/contacto',              0, 5),
(N'Encabezado', N'Aula Virtual',          N'https://gruposercal.edu.pe/', 1, 6),
(N'PieDePagina', N'Libro de Reclamaciones', N'/libro-reclamaciones', 0, 1),
(N'PieDePagina', N'Trabaja con Nosotros',   N'/trabaja-con-nosotros', 0, 2),
(N'PieDePagina', N'Términos y Condiciones', N'/terminos-y-condiciones', 0, 3);

INSERT INTO dbo.Categorias (Nombre, UrlAmigable, Descripcion, Icono, Orden) VALUES
(N'Gestión Pública',            N'gestion-publica',           N'Programas actualizados en normativa, contrataciones y gestión del Estado.', N'landmark', 1),
(N'Minería e Ingeniería',       N'mineria-ingenieria',        N'Capacitación especializada para operaciones mineras y seguridad industrial.', N'hard-hat', 2),
(N'Ofimática y Administración', N'ofimatica-administracion',  N'Herramientas digitales, trámite documentario y gestión administrativa.', N'laptop', 3),
(N'Capacitación Técnica',       N'capacitacion-tecnica',      N'Cursos prácticos y técnicos orientados a la empleabilidad inmediata.', N'wrench', 4);
GO

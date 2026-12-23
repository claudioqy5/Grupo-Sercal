# GRUPO SERCAL — Sistema Web 100% Administrable

Arquitectura preparada para mejorar `https://gruposercal.edu.pe/` manteniendo el **Aula Virtual (Moodle)** intacta (solo enlace externo configurable).

## Stack
- **Base de datos:** SQL Server (`GrupoSercalDB`, **12 tablas** en español claro)
- **Backend:** ASP.NET Core Web API (.NET 9) + Entity Framework Core + JWT
- **Frontend:** Next.js 15 (App Router, SSR/SEO real) + React + TypeScript + CSS (`Plus Jakarta Sans`)
- **Chatbot:** Asistente inteligente conectado a `Programas`, `Paginas`, `ConfiguracionSitio` y `ConversacionesChatbot` (modo local incluido y soporte opcional para OpenAI)
- **Despliegue:** VPS de Hostinger (`docker-compose.yml`)

## Estructura
```text
GRUPO SERCAL/
├── database/
│   └── 01_crear_grupo_sercal_db.sql
├── backend/
├── frontend/
└── docker-compose.yml
```

## Puesta en marcha local

### 1. Base de datos (SQL Server)
Abre SSMS y ejecuta:
- `database/01_crear_grupo_sercal_db.sql`

### 2. Backend (.NET 9)
```powershell
cd backend
dotnet restore
dotnet run --urls http://localhost:5000
```
- Swagger: `http://localhost:5000/swagger`
- Crea tu administrador inicial llamando a `POST /api/auth/setup-admin` (solo funciona si aún no hay usuarios).

### 3. Frontend (Next.js)
```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```
- Web pública: `http://localhost:3000`
- Panel admin: `http://localhost:3000/admin`
- Sitemap SEO: `http://localhost:3000/sitemap.xml`

## Despliegue en VPS de Hostinger
```bash
docker compose up -d --build
```
Configura tu proxy inverso (Nginx / Caddy / Traefik) apuntando el dominio principal a `web:3000` y `/api` (o subdominio `api.`) a `api:8080`.
Luego ejecuta el script `database/01_crear_grupo_sercal_db.sql` contra el contenedor `gruposercal-sql`.

## Pasarela de pagos (próximamente)
La tabla `OrdenesPago`, el endpoint `POST /api/public/ordenes-pago`, el botón en `/programas/[urlAmigable]` y el flag `PAGOS_ACTIVOS` en `ConfiguracionSitio` ya están listos para integrar **Culqi, Mercado Pago, Niubiz o Izipay**.

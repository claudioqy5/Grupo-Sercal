import Link from 'next/link';
import { getInicio } from '@/lib/api';
import { ProgramCard } from '@/components/ProgramCard';

export default async function HomePage() {
  const { configuracion, anuncios, categorias, destacados } = await getInicio();
  const anuncio = anuncios[0];
  const aulaVirtual = configuracion.AULA_VIRTUAL_URL || 'https://gruposercal.edu.pe/';

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">Formación continua · Certificación verificable</span>
            <h1>{anuncio?.titulo || 'Potencia tu perfil profesional con GRUPO SERCAL'}</h1>
            <p>
              {anuncio?.subtitulo ||
                'Cursos, diplomados y especializaciones en Gestión Pública, Minería e Ingeniería, Ofimática y capacitación técnica con acceso 24/7 a nuestra Aula Virtual.'}
            </p>
            <div className="hero-actions">
              <Link href={anuncio?.urlBoton || '/programas'} className="btn btn-gold">
                {anuncio?.textoBoton || 'Explorar programas'}
              </Link>
              <Link href="/verificar-certificado" className="btn btn-outline">
                Verificar certificado
              </Link>
            </div>
          </div>

          <div className="hero-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>Respaldo académico</h2>
            <p style={{ fontSize: '0.9rem', marginBottom: '1rem', opacity: 0.85 }}>
              Portal web administrable conectado al ecosistema educativo de Grupo Sercal.
            </p>
            <div className="hero-stats">
              <div className="stat-box">
                <div className="stat-value">100%</div>
                <div className="stat-label">Certificados verificables</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">24/7</div>
                <div className="stat-label">Aula Virtual Moodle</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{categorias.length}+</div>
                <div className="stat-label">Áreas de formación</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">IA</div>
                <div className="stat-label">Asistente en línea</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Áreas de especialización</h2>
              <p>Elige la línea formativa que impulsa tu empleabilidad.</p>
            </div>
            <Link href="/programas" className="btn btn-outline btn-sm">Ver todo el catálogo</Link>
          </div>

          <div className="grid-4">
            {categorias.map((cat) => (
              <Link key={cat.categoriaId} href={`/programas?categoria=${cat.urlAmigable}`} className="card">
                <h3 style={{ color: 'var(--navy)', marginBottom: '0.35rem', fontSize: '1.08rem' }}>
                  {cat.nombre}
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                  {cat.descripcion || 'Programas actualizados orientados a la práctica profesional.'}
                </p>
                <span style={{ color: 'var(--blue)', fontSize: '0.86rem', fontWeight: 600 }}>
                  {cat.totalProgramas ?? 0} programas →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#fff', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Programas destacados</h2>
              <p>Cursos y diplomados con mayor demanda profesional.</p>
            </div>
            <Link href="/programas" className="btn btn-primary btn-sm">Ver catálogo completo</Link>
          </div>

          {destacados.length > 0 ? (
            <div className="grid-3">
              {destacados.map((p) => (
                <ProgramCard key={p.programaId} programa={p} />
              ))}
            </div>
          ) : (
            <div className="alert alert-info">
              Aún no hay programas destacados cargados. Inicia sesión en <Link href="/admin" style={{ textDecoration: 'underline', fontWeight: 600 }}>/admin</Link> para publicar tu primer curso o diplomado.
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container grid-2">
          <div className="card">
            <h3 style={{ color: 'var(--navy)', marginBottom: '0.45rem' }}>¿Ya eres alumno matriculado?</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
              Ingresa directamente a nuestra Aula Virtual en Moodle para revisar clases, materiales y evaluaciones.
            </p>
            <a href={aulaVirtual} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Ir al Aula Virtual
            </a>
          </div>

          <div className="card">
            <h3 style={{ color: 'var(--navy)', marginBottom: '0.45rem' }}>Validación de certificados</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
              Verifica al instante la autenticidad de cualquier certificado emitido por Grupo Sercal con tu DNI o código.
            </p>
            <Link href="/verificar-certificado" className="btn btn-outline btn-sm">
              Verificar ahora
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

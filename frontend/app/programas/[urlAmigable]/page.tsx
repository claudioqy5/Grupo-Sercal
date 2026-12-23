import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getConfiguracion, getProgramaDetalle } from '@/lib/api';
import { ProgramaAcciones } from '@/components/ProgramaAcciones';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ urlAmigable: string }>;
}): Promise<Metadata> {
  const { urlAmigable } = await params;
  const programa = await getProgramaDetalle(urlAmigable);
  if (!programa) return { title: 'Programa no encontrado' };

  return {
    title: programa.titulo,
    description: programa.resumen || `${programa.tipoPrograma} en ${programa.categoriaNombre} - GRUPO SERCAL`,
    openGraph: {
      title: programa.titulo,
      description: programa.resumen || '',
      images: programa.imagenPortadaUrl ? [programa.imagenPortadaUrl] : [],
      type: 'website',
    },
  };
}

export default async function ProgramaDetallePage({
  params,
}: {
  params: Promise<{ urlAmigable: string }>;
}) {
  const { urlAmigable } = await params;
  const [programa, { configuracion }] = await Promise.all([
    getProgramaDetalle(urlAmigable),
    getConfiguracion(),
  ]);

  if (!programa) notFound();

  let temario: Array<{ modulo: string; temas?: string[] }> = [];
  let docentes: Array<{ nombre: string; especialidad?: string }> = [];
  try { if (programa.temarioJson) temario = JSON.parse(programa.temarioJson); } catch { /* ignore */ }
  try { if (programa.docentesJson) docentes = JSON.parse(programa.docentesJson); } catch { /* ignore */ }

  const precio = programa.precioPromo ?? programa.precioRegular ?? null;
  const pagosActivos = configuracion.PAGOS_ACTIVOS === '1';

  return (
    <section className="section">
      <div className="container">
        <div style={{ marginBottom: '1rem', fontSize: '0.88rem', color: 'var(--muted)' }}>
          <Link href="/">Inicio</Link> / <Link href="/programas">Programas</Link> /{' '}
          <Link href={`/programas?categoria=${programa.categoriaUrl}`}>{programa.categoriaNombre}</Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 0.65fr', gap: '2rem', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <div className="card">
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <span className="pill">{programa.tipoPrograma}</span>
                <span className="pill pill-green">{programa.modalidad}</span>
                {programa.horasAcademicas ? <span className="pill">{programa.horasAcademicas} horas académicas</span> : null}
              </div>
              <h1 style={{ color: 'var(--navy)', fontSize: '2rem', lineHeight: 1.2, marginBottom: '0.75rem' }}>
                {programa.titulo}
              </h1>
              {programa.resumen && <p style={{ color: 'var(--muted)', fontSize: '1.05rem' }}>{programa.resumen}</p>}

              {programa.brochurePdfUrl && (
                <a href={programa.brochurePdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }}>
                  Descargar Brochure PDF
                </a>
              )}
            </div>

            {programa.descripcionHtml && (
              <div className="card">
                <h2 style={{ color: 'var(--navy)', marginBottom: '0.75rem' }}>Descripción</h2>
                <div dangerouslySetInnerHTML={{ __html: programa.descripcionHtml }} />
              </div>
            )}

            {temario.length > 0 && (
              <div className="card">
                <h2 style={{ color: 'var(--navy)', marginBottom: '0.75rem' }}>Temario</h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {temario.map((m, idx) => (
                    <div key={idx} style={{ padding: '0.9rem', border: '1px solid var(--border)', borderRadius: 10 }}>
                      <strong style={{ color: 'var(--navy)' }}>{m.modulo}</strong>
                      {m.temas?.length ? (
                        <ul style={{ marginTop: '0.4rem', paddingLeft: '1.25rem', color: 'var(--muted)' }}>
                          {m.temas.map((t, j) => <li key={j}>{t}</li>)}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {docentes.length > 0 && (
              <div className="card">
                <h2 style={{ color: 'var(--navy)', marginBottom: '0.75rem' }}>Docente(s)</h2>
                <div className="grid-2">
                  {docentes.map((d, idx) => (
                    <div key={idx} style={{ padding: '0.9rem', border: '1px solid var(--border)', borderRadius: 10 }}>
                      <strong>{d.nombre}</strong>
                      {d.especialidad && <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>{d.especialidad}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <ProgramaAcciones
            programaId={programa.programaId}
            titulo={programa.titulo}
            precio={precio}
            pagosActivos={pagosActivos}
            whatsapp={configuracion.WHATSAPP || '+51997099683'}
          />
        </div>
      </div>
    </section>
  );
}

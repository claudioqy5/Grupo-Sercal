import type { Metadata } from 'next';
import { getPagina } from '@/lib/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pagina: string }>;
}): Promise<Metadata> {
  const { pagina } = await params;
  const data = await getPagina(pagina);
  if (!data) return { title: 'Página institucional' };
  return {
    title: data.tituloBuscador || data.titulo,
    description: data.descripcionBuscador || undefined,
  };
}

export default async function PaginaDinamica({
  params,
}: {
  params: Promise<{ pagina: string }>;
}) {
  const { pagina } = await params;
  const data = await getPagina(pagina);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 880 }}>
        <div className="card">
          <h1 style={{ color: 'var(--navy)', marginBottom: '1rem' }}>
            {data?.titulo || pagina.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </h1>
          {data?.contenidoHtml ? (
            <div dangerouslySetInnerHTML={{ __html: data.contenidoHtml }} />
          ) : (
            <p style={{ color: 'var(--muted)' }}>
              Esta sección es 100% administrable desde el panel <strong>/admin</strong> (tabla <code>Paginas</code> con URL amigable <code>{pagina}</code>).
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategorias, getProgramas } from '@/lib/api';
import { ProgramCard } from '@/components/ProgramCard';

export const metadata: Metadata = {
  title: 'Programas, Cursos y Diplomados',
  description: 'Explora todos los cursos, diplomados y especializaciones de GRUPO SERCAL.',
};

export default async function ProgramasPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; tipo?: string; buscar?: string }>;
}) {
  const params = await searchParams;
  const [categorias, programas] = await Promise.all([
    getCategorias(),
    getProgramas(params),
  ]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2>Catálogo de Programas</h2>
            <p>Filtra por área, tipo de programa o palabra clave.</p>
          </div>
        </div>

        <form method="GET" className="card" style={{ marginBottom: '2rem', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.85rem', alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="buscar">Buscar</label>
            <input id="buscar" name="buscar" defaultValue={params.buscar || ''} className="input" placeholder="Ej. Gestión pública, minería, excel..." />
          </div>
          <div className="field">
            <label htmlFor="categoria">Categoría</label>
            <select id="categoria" name="categoria" defaultValue={params.categoria || ''} className="select">
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c.categoriaId} value={c.urlAmigable}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="tipo">Tipo</label>
            <select id="tipo" name="tipo" defaultValue={params.tipo || ''} className="select">
              <option value="">Todos</option>
              <option value="Curso">Curso</option>
              <option value="Diplomado">Diplomado</option>
              <option value="Especializacion">Especialización</option>
              <option value="Taller">Taller</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Filtrar</button>
        </form>

        {programas.length > 0 ? (
          <div className="grid-3">
            {programas.map((p) => (
              <ProgramCard key={p.programaId} programa={p} />
            ))}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <h3 style={{ color: 'var(--navy)', marginBottom: '0.5rem' }}>No se encontraron programas</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
              Prueba cambiando los filtros o consulta con nuestro Asistente Sercal en el chat.
            </p>
            <Link href="/programas" className="btn btn-outline btn-sm">Limpiar filtros</Link>
          </div>
        )}
      </div>
    </section>
  );
}

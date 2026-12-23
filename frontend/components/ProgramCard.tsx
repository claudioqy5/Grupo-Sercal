import Link from 'next/link';
import type { ProgramaResumen } from '@/lib/types';

export function ProgramCard({ programa }: { programa: ProgramaResumen }) {
  const precioFinal = programa.precioPromo ?? programa.precioRegular;

  return (
    <article className="card program-card">
      <div className="program-cover">
        {programa.imagenPortadaUrl && (
          <img src={programa.imagenPortadaUrl} alt={programa.titulo} />
        )}
        <span className="program-badge">{programa.tipoPrograma}</span>
      </div>

      <div className="program-body">
        <div className="program-meta">
          <span>{programa.categoriaNombre}</span>
          <span>· {programa.modalidad}</span>
          {programa.horasAcademicas ? <span>· {programa.horasAcademicas} h</span> : null}
        </div>

        <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)', lineHeight: 1.3 }}>
          <Link href={`/programas/${programa.urlAmigable}`}>{programa.titulo}</Link>
        </h3>

        {programa.resumen && (
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>{programa.resumen}</p>
        )}

        <div className="program-footer">
          <div className="price">
            {programa.precioPromo && programa.precioRegular && (
              <span className="price-old">S/ {programa.precioRegular.toFixed(2)}</span>
            )}
            {precioFinal != null ? `S/ ${precioFinal.toFixed(2)}` : 'Consultar'}
          </div>
          <Link href={`/programas/${programa.urlAmigable}`} className="btn btn-outline btn-sm">
            Ver detalle
          </Link>
        </div>
      </div>
    </article>
  );
}

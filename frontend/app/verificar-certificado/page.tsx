'use client';

import { useState } from 'react';
import type { Certificado } from '@/lib/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function VerificarCertificadoPage() {
  const [consulta, setConsulta] = useState('');
  const [resultados, setResultados] = useState<Certificado[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function buscar(e: React.FormEvent) {
    e.preventDefault();
    if (!consulta.trim()) return;
    setCargando(true);
    setError('');
    setResultados(null);

    try {
      const res = await fetch(`${API_URL}/api/public/certificados/verificar?consulta=${encodeURIComponent(consulta.trim())}`);
      if (!res.ok) throw new Error('No se pudo consultar.');
      setResultados(await res.json());
    } catch {
      setError('Error al conectar con el servidor de verificación.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="section-header">
          <div>
            <h2>Verificación de Certificados</h2>
            <p>Ingresa el número de DNI o código de verificación del certificado.</p>
          </div>
        </div>

        <form onSubmit={buscar} className="card" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Ej. 12345678 o GSC-2026-0001"
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={cargando}>
            {cargando ? 'Buscando...' : 'Verificar'}
          </button>
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {resultados && resultados.length === 0 && (
          <div className="alert alert-info">
            No se encontraron certificados con ese DNI o código. Verifica que esté bien escrito.
          </div>
        )}

        {resultados && resultados.length > 0 && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {resultados.map((c) => (
              <div key={c.certificadoId} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <strong style={{ color: 'var(--navy)', fontSize: '1.1rem' }}>{c.nombrePrograma}</strong>
                  <span className={`pill ${c.estado === 'Vigente' ? 'pill-green' : 'pill-amber'}`}>{c.estado}</span>
                </div>
                <p><strong>Participante:</strong> {c.nombreCompleto} ({c.tipoDocumento}: {c.numeroDocumento})</p>
                <p><strong>Código:</strong> {c.codigoVerificacion}</p>
                <p><strong>Fecha de emisión:</strong> {c.fechaEmision}</p>
                {c.horasAcademicas ? <p><strong>Horas académicas:</strong> {c.horasAcademicas}</p> : null}
                {c.archivoPdfUrl && (
                  <a href={c.archivoPdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }}>
                    Descargar PDF
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

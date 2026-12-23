'use client';

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function TrabajaConNosotrosPage() {
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const [archivoCvUrl, setArchivoCvUrl] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado(null);
    try {
      const res = await fetch(`${API_URL}/api/public/interesados`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipoSolicitud: 'Postulacion',
          nombreCompleto,
          correo,
          telefono,
          especialidad,
          archivoCvUrl,
          mensaje,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'Error al registrar.');
      setEstado({ tipo: 'ok', texto: 'Postulación enviada correctamente. ¡Gracias por tu interés!' });
      setNombreCompleto('');
      setCorreo('');
      setTelefono('');
      setEspecialidad('');
      setArchivoCvUrl('');
      setMensaje('');
    } catch (err) {
      setEstado({ tipo: 'err', texto: err instanceof Error ? err.message : 'Error de conexión.' });
    }
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="section-header">
          <div>
            <h2>Trabaja con Nosotros</h2>
            <p>Únete a nuestro equipo docente o administrativo enviando tu perfil y enlace a tu CV.</p>
          </div>
        </div>

        <form onSubmit={enviar} className="card form-grid">
          <div className="field">
            <label>Nombre completo *</label>
            <input className="input" required value={nombreCompleto} onChange={(e) => setNombreCompleto(e.target.value)} />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Correo *</label>
              <input className="input" type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
            </div>
            <div className="field">
              <label>Teléfono *</label>
              <input className="input" required value={telefono} onChange={(e) => setTelefono(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Especialidad / Área *</label>
            <input className="input" required value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} placeholder="Ej. Docente en Contrataciones del Estado" />
          </div>
          <div className="field">
            <label>Enlace a tu CV (Google Drive / PDF)</label>
            <input className="input" value={archivoCvUrl} onChange={(e) => setArchivoCvUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="field">
            <label>Presentación breve</label>
            <textarea className="textarea" rows={3} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
          </div>
          {estado && <div className={`alert ${estado.tipo === 'ok' ? 'alert-success' : 'alert-error'}`}>{estado.texto}</div>}
          <button type="submit" className="btn btn-primary">Enviar postulación</button>
        </form>
      </div>
    </section>
  );
}

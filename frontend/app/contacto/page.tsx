'use client';

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ContactoPage() {
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado(null);
    try {
      const res = await fetch(`${API_URL}/api/public/interesados`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipoSolicitud: 'Contacto', nombreCompleto, correo, telefono, mensaje }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'Error al enviar.');
      setEstado({ tipo: 'ok', texto: data.mensaje });
      setNombreCompleto('');
      setCorreo('');
      setTelefono('');
      setMensaje('');
    } catch (err) {
      setEstado({ tipo: 'err', texto: err instanceof Error ? err.message : 'Error de conexión.' });
    }
  }

  return (
    <section className="section">
      <div className="container grid-2" style={{ alignItems: 'start' }}>
        <div>
          <h2 style={{ color: 'var(--navy)', marginBottom: '0.5rem' }}>Contáctanos</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
            Escríbenos para recibir asesoría sobre nuestros cursos, diplomados, capacitaciones corporativas o certificados.
          </p>
          <div className="card">
            <p><strong>WhatsApp:</strong> +51 997 099 683</p>
            <p><strong>Correo:</strong> contacto@gruposercal.edu.pe</p>
          </div>
        </div>

        <form onSubmit={enviar} className="card form-grid">
          <div className="field">
            <label>Nombre completo *</label>
            <input className="input" required value={nombreCompleto} onChange={(e) => setNombreCompleto(e.target.value)} />
          </div>
          <div className="field">
            <label>Correo electrónico *</label>
            <input className="input" type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
          </div>
          <div className="field">
            <label>Teléfono / WhatsApp</label>
            <input className="input" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
          <div className="field">
            <label>Mensaje *</label>
            <textarea className="textarea" rows={4} required value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
          </div>
          {estado && <div className={`alert ${estado.tipo === 'ok' ? 'alert-success' : 'alert-error'}`}>{estado.texto}</div>}
          <button type="submit" className="btn btn-primary">Enviar mensaje</button>
        </form>
      </div>
    </section>
  );
}

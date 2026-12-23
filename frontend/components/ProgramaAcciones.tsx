'use client';

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export function ProgramaAcciones({
  programaId,
  titulo,
  precio,
  pagosActivos,
  whatsapp,
}: {
  programaId: number;
  titulo: string;
  precio: number | null;
  pagosActivos: boolean;
  whatsapp: string;
}) {
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'err' | 'info'; texto: string } | null>(null);
  const [cargando, setCargando] = useState(false);

  async function enviarPreinscripcion(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setEstado(null);

    try {
      const res = await fetch(`${API_URL}/api/public/interesados`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programaId,
          tipoSolicitud: 'Inscripcion',
          nombreCompleto,
          correo,
          telefono,
          numeroDocumento,
          mensaje: mensaje || `Interés en ${titulo}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'No se pudo enviar');
      setEstado({ tipo: 'ok', texto: data.mensaje });
      setNombreCompleto('');
      setCorreo('');
      setTelefono('');
      setNumeroDocumento('');
      setMensaje('');
    } catch (err) {
      setEstado({ tipo: 'err', texto: err instanceof Error ? err.message : 'Error al registrar.' });
    } finally {
      setCargando(false);
    }
  }

  async function crearOrdenPago() {
    if (!nombreCompleto.trim() || !correo.trim()) {
      setEstado({ tipo: 'info', texto: 'Completa tu nombre y correo arriba para generar tu orden de pago.' });
      return;
    }
    setCargando(true);
    setEstado(null);

    try {
      const res = await fetch(`${API_URL}/api/public/ordenes-pago`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programaId,
          clienteNombre: nombreCompleto,
          clienteCorreo: correo,
          clienteTelefono: telefono,
          clienteDocumento: numeroDocumento,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'No se pudo crear la orden.');
      setEstado({ tipo: 'ok', texto: `Orden ${data.codigoOrden} generada. ${data.mensaje}` });
    } catch (err) {
      setEstado({ tipo: 'err', texto: err instanceof Error ? err.message : 'Error al crear orden.' });
    } finally {
      setCargando(false);
    }
  }

  const wsDigits = whatsapp.replace(/\D/g, '');
  const wsUrl = `https://wa.me/${wsDigits}?text=${encodeURIComponent(`Hola, quiero información sobre: ${titulo}`)}`;

  return (
    <div className="card" style={{ position: 'sticky', top: '92px' }}>
      <div style={{ marginBottom: '1rem' }}>
        <span className="pill pill-amber">Inscripciones abiertas</span>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy)', marginTop: '0.5rem' }}>
          {precio != null ? `S/ ${precio.toFixed(2)}` : 'Consultar inversión'}
        </div>
      </div>

      <form className="form-grid" onSubmit={enviarPreinscripcion}>
        <div className="field">
          <label>Nombre completo *</label>
          <input className="input" required value={nombreCompleto} onChange={(e) => setNombreCompleto(e.target.value)} />
        </div>
        <div className="field">
          <label>Correo electrónico *</label>
          <input className="input" type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </div>
        <div className="field">
          <label>Teléfono / WhatsApp *</label>
          <input className="input" required value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </div>
        <div className="field">
          <label>DNI (opcional)</label>
          <input className="input" value={numeroDocumento} onChange={(e) => setNumeroDocumento(e.target.value)} />
        </div>
        <div className="field">
          <label>Consulta (opcional)</label>
          <textarea className="textarea" rows={2} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
        </div>

        {estado && (
          <div className={`alert ${estado.tipo === 'ok' ? 'alert-success' : estado.tipo === 'err' ? 'alert-error' : 'alert-info'}`}>
            {estado.texto}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={cargando}>
          {cargando ? 'Enviando...' : 'Solicitar inscripción'}
        </button>

        {/* Botón preparado para conectar Culqi, Mercado Pago, Niubiz o Izipay */}
        <button type="button" className="btn btn-gold" onClick={crearOrdenPago} disabled={cargando}>
          {pagosActivos ? 'Pagar en línea' : 'Reservar orden (Pago próximamente)'}
        </button>

        <a href={wsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          Consultar por WhatsApp
        </a>
      </form>
    </div>
  );
}

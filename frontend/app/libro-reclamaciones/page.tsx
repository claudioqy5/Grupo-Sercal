'use client';

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function LibroReclamacionesPage() {
  const [form, setForm] = useState({
    tipoDocumento: 'DNI',
    numeroDocumento: '',
    nombreCompleto: '',
    esMenorEdad: false,
    nombreApoderado: '',
    correo: '',
    telefono: '',
    direccion: '',
    tipoBien: 'Servicio',
    montoReclamado: '',
    tipoRegistro: 'Reclamo',
    detalle: '',
    pedidoConsumidor: '',
  });
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado(null);
    try {
      const res = await fetch(`${API_URL}/api/public/libro-reclamaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          montoReclamado: form.montoReclamado ? Number(form.montoReclamado) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'Error al registrar.');
      setEstado({ tipo: 'ok', texto: `Registrado correctamente. Tu código de seguimiento es: ${data.codigoSeguimiento}` });
    } catch (err) {
      setEstado({ tipo: 'err', texto: err instanceof Error ? err.message : 'Error de conexión.' });
    }
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="section-header">
          <div>
            <h2>Libro de Reclamaciones Virtual</h2>
            <p>Conforme al Código de Protección y Defensa del Consumidor (Perú).</p>
          </div>
        </div>

        <form onSubmit={enviar} className="card form-grid">
          <div className="grid-2">
            <div className="field">
              <label>Tipo de documento</label>
              <select className="select" value={form.tipoDocumento} onChange={(e) => setForm({ ...form, tipoDocumento: e.target.value })}>
                <option value="DNI">DNI</option>
                <option value="CE">Carnet de Extranjería</option>
                <option value="Pasaporte">Pasaporte</option>
              </select>
            </div>
            <div className="field">
              <label>Número de documento *</label>
              <input className="input" required value={form.numeroDocumento} onChange={(e) => setForm({ ...form, numeroDocumento: e.target.value })} />
            </div>
          </div>

          <div className="field">
            <label>Nombre completo *</label>
            <input className="input" required value={form.nombreCompleto} onChange={(e) => setForm({ ...form, nombreCompleto: e.target.value })} />
          </div>

          <div className="grid-2">
            <div className="field">
              <label>Correo *</label>
              <input className="input" type="email" required value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
            </div>
            <div className="field">
              <label>Teléfono *</label>
              <input className="input" required value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
            </div>
          </div>

          <div className="field">
            <label>Dirección *</label>
            <input className="input" required value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
          </div>

          <div className="grid-2">
            <div className="field">
              <label>Tipo de bien</label>
              <select className="select" value={form.tipoBien} onChange={(e) => setForm({ ...form, tipoBien: e.target.value })}>
                <option value="Servicio">Servicio</option>
                <option value="Producto">Producto</option>
              </select>
            </div>
            <div className="field">
              <label>Tipo de registro</label>
              <select className="select" value={form.tipoRegistro} onChange={(e) => setForm({ ...form, tipoRegistro: e.target.value })}>
                <option value="Reclamo">Reclamo</option>
                <option value="Queja">Queja</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Detalle *</label>
            <textarea className="textarea" rows={4} required value={form.detalle} onChange={(e) => setForm({ ...form, detalle: e.target.value })} />
          </div>

          <div className="field">
            <label>Pedido del consumidor *</label>
            <textarea className="textarea" rows={3} required value={form.pedidoConsumidor} onChange={(e) => setForm({ ...form, pedidoConsumidor: e.target.value })} />
          </div>

          {estado && <div className={`alert ${estado.tipo === 'ok' ? 'alert-success' : 'alert-error'}`}>{estado.texto}</div>}
          <button type="submit" className="btn btn-primary">Registrar en el Libro de Reclamaciones</button>
        </form>
      </div>
    </section>
  );
}

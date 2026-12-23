'use client';

import { useState } from 'react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ChatMsg {
  remitente: 'Usuario' | 'Asistente';
  texto: string;
  urlSugerida?: string | null;
}

export function ChatbotWidget({ nombre = 'Asistente Sercal', activo = true }: { nombre?: string; activo?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [sesion, setSesion] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensajes, setMensajes] = useState<ChatMsg[]>([
    {
      remitente: 'Asistente',
      texto: `¡Hola! Soy ${nombre}. Pregúntame sobre cursos, diplomados, precios, verificación de certificados o el acceso al Aula Virtual.`,
    },
  ]);

  if (!activo) return null;

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const texto = input.trim();
    if (!texto || cargando) return;

    setInput('');
    setMensajes((prev) => [...prev, { remitente: 'Usuario', texto }]);
    setCargando(true);

    try {
      const res = await fetch(`${API_URL}/api/chatbot/mensaje`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigoSesion: sesion, mensaje: texto }),
      });

      if (!res.ok) throw new Error('Error en la respuesta');
      const data = await res.json();
      setSesion(data.codigoSesion);
      setMensajes((prev) => [
        ...prev,
        {
          remitente: 'Asistente',
          texto: data.respuesta,
          urlSugerida: data.programaSugeridoUrl,
        },
      ]);
    } catch {
      setMensajes((prev) => [
        ...prev,
        {
          remitente: 'Asistente',
          texto: 'No pude conectar con el servidor en este momento. Verifica que la API .NET esté encendida o escríbenos por WhatsApp.',
        },
      ]);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setAbierto((v) => !v)}
        aria-label={abierto ? 'Cerrar asistente' : 'Abrir asistente virtual'}
      >
        {abierto ? '✕' : '💬'}
      </button>

      {abierto && (
        <aside className="chatbot-panel" aria-label={nombre}>
          <div className="chatbot-head">
            <div>
              <strong>{nombre}</strong>
              <div style={{ fontSize: '0.76rem', opacity: 0.85 }}>En línea · Respuesta inmediata</div>
            </div>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.1rem', cursor: 'pointer' }}
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>

          <div className="chatbot-messages">
            {mensajes.map((m, idx) => (
              <div key={idx} className={`chat-bubble ${m.remitente === 'Usuario' ? 'chat-user' : 'chat-bot'}`}>
                <div>{m.texto}</div>
                {m.urlSugerida && (
                  <Link
                    href={m.urlSugerida}
                    style={{ display: 'inline-block', marginTop: '0.45rem', color: '#1d4ed8', fontWeight: 600, fontSize: '0.84rem' }}
                  >
                    Ver programa →
                  </Link>
                )}
              </div>
            ))}
            {cargando && <div className="chat-bubble chat-bot">Escribiendo...</div>}
          </div>

          <form className="chatbot-form" onSubmit={enviar}>
            <input
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu consulta..."
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
              Enviar
            </button>
          </form>
        </aside>
      )}
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

type Tab = 'resumen' | 'programas' | 'categorias' | 'certificados' | 'interesados' | 'menus' | 'paginas' | 'configuracion' | 'reclamos' | 'ordenes' | 'chatbot';

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<{ nombreCompleto: string; rol: string } | null>(null);
  const [tab, setTab] = useState<Tab>('resumen');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [errorLogin, setErrorLogin] = useState('');
  const [datos, setDatos] = useState<Record<string, unknown>>({});
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem('gs_token');
    const u = localStorage.getItem('gs_usuario');
    if (t) setToken(t);
    if (u) {
      try { setUsuario(JSON.parse(u)); } catch { /* ignore */ }
    }
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setErrorLogin('');
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, clave }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'Error al iniciar sesión');
      localStorage.setItem('gs_token', data.token);
      localStorage.setItem('gs_usuario', JSON.stringify(data.usuario));
      setToken(data.token);
      setUsuario(data.usuario);
    } catch (err) {
      setErrorLogin(err instanceof Error ? err.message : 'No se pudo conectar con la API.');
    }
  }

  function logout() {
    localStorage.removeItem('gs_token');
    localStorage.removeItem('gs_usuario');
    setToken(null);
    setUsuario(null);
  }

  async function cargarTab(target: Tab, authToken: string) {
    setCargando(true);
    const endpointMap: Record<Tab, string> = {
      resumen: '/api/admin/resumen',
      programas: '/api/admin/programas',
      categorias: '/api/admin/categorias',
      certificados: '/api/admin/certificados',
      interesados: '/api/admin/interesados',
      menus: '/api/admin/menus',
      paginas: '/api/admin/paginas',
      configuracion: '/api/admin/configuracion',
      reclamos: '/api/admin/libro-reclamaciones',
      ordenes: '/api/admin/ordenes-pago',
      chatbot: '/api/admin/chatbot',
    };
    try {
      const res = await fetch(`${API_URL}${endpointMap[target]}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) { logout(); return; }
      const json = await res.json();
      setDatos((prev) => ({ ...prev, [target]: json }));
    } catch {
      /* ignore */
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    if (token) void cargarTab(tab, token);
  }, [token, tab]);

  if (!token) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <form onSubmit={login} className="card form-grid">
            <h1 style={{ color: 'var(--navy)', fontSize: '1.5rem' }}>Panel Administrativo</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              Inicia sesión para administrar cursos, certificados, menús, páginas, chatbot y configuración.
            </p>
            <div className="field">
              <label>Correo</label>
              <input className="input" type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
            </div>
            <div className="field">
              <label>Contraseña</label>
              <input className="input" type="password" required value={clave} onChange={(e) => setClave(e.target.value)} />
            </div>
            {errorLogin && <div className="alert alert-error">{errorLogin}</div>}
            <button type="submit" className="btn btn-primary">Ingresar</button>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              ¿Primera vez? Crea tu administrador inicial mediante <code>POST /api/auth/setup-admin</code> en Swagger.
            </p>
          </form>
        </div>
      </section>
    );
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'programas', label: 'Programas' },
    { id: 'categorias', label: 'Categorías' },
    { id: 'certificados', label: 'Certificados' },
    { id: 'interesados', label: 'Interesados' },
    { id: 'menus', label: 'Menús' },
    { id: 'paginas', label: 'Páginas' },
    { id: 'configuracion', label: 'Configuración' },
    { id: 'reclamos', label: 'Libro Reclamaciones' },
    { id: 'ordenes', label: 'Órdenes de Pago' },
    { id: 'chatbot', label: 'Chatbot' },
  ];

  const actual = datos[tab];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div style={{ marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
          <strong style={{ color: '#fff' }}>{usuario?.nombreCompleto || 'Administrador'}</strong>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{usuario?.rol || 'Admin'}</div>
        </div>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`admin-nav-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <button type="button" className="admin-nav-btn" onClick={logout} style={{ marginTop: 'auto', color: '#fca5a5' }}>
          Cerrar sesión
        </button>
      </aside>

      <div className="admin-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h1 style={{ color: 'var(--navy)', fontSize: '1.6rem' }}>
            {tabs.find((t) => t.id === tab)?.label}
          </h1>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => cargarTab(tab, token)}>
            Actualizar
          </button>
        </div>

        {cargando && <p style={{ color: 'var(--muted)' }}>Cargando...</p>}

        {!cargando && tab === 'resumen' && actual && typeof actual === 'object' && (
          <div className="grid-4">
            {Object.entries(actual as Record<string, number>).map(([k, v]) => (
              <div key={k} className="card">
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', textTransform: 'capitalize' }}>{k}</div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--navy)' }}>{v}</div>
              </div>
            ))}
          </div>
        )}

        {!cargando && tab !== 'resumen' && Array.isArray(actual) && (
          <div className="table-wrap">
            {actual.length === 0 ? (
              <p style={{ padding: '1.5rem', color: 'var(--muted)' }}>
                No hay registros todavía en esta sección.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    {Object.keys(actual[0] as Record<string, unknown>).slice(0, 6).map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(actual as Array<Record<string, unknown>>).map((row, i) => (
                    <tr key={i}>
                      {Object.keys(actual[0] as Record<string, unknown>).slice(0, 6).map((col) => (
                        <td key={col}>
                          {row[col] === null || row[col] === undefined
                            ? '—'
                            : typeof row[col] === 'object'
                              ? JSON.stringify(row[col])
                              : String(row[col]).slice(0, 80)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

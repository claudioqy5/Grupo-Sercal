import Link from 'next/link';
import type { MenuItem } from '@/lib/types';

export function Footer({
  nombreSitio,
  configuracion,
  menus,
}: {
  nombreSitio: string;
  configuracion: Record<string, string>;
  menus: MenuItem[];
}) {
  const footerMenus = menus.filter((m) => m.ubicacion === 'PieDePagina');
  const whatsapp = configuracion.WHATSAPP || '+51997099683';
  const correo = configuracion.CORREO_CONTACTO || 'contacto@gruposercal.edu.pe';

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <img
                src="/images/logo-sercal.png"
                alt={nombreSitio}
                className="footer-logo"
              />
            </div>
            <p style={{ fontSize: '0.92rem', maxWidth: 380 }}>
              Institución especializada en capacitación y actualización profesional en
              Gestión Pública, Minería e Ingeniería, Ofimática y cursos técnicos.
            </p>
          </div>

          <div>
            <h4>Enlaces importantes</h4>
            <ul className="footer-links">
              <li><Link href="/programas">Catálogo de Programas</Link></li>
              <li><Link href="/verificar-certificado">Verificar Certificado</Link></li>
              {footerMenus.map((m) => (
                <li key={m.menuId}>
                  <Link href={m.url} target={m.abrirNuevaPestana ? '_blank' : undefined}>
                    {m.texto}
                  </Link>
                </li>
              ))}
              <li><Link href="/admin">Panel Administrativo</Link></li>
            </ul>
          </div>

          <div>
            <h4>Contacto</h4>
            <ul className="footer-links">
              <li>WhatsApp: {whatsapp}</li>
              <li>Correo: {correo}</li>
              <li>
                <a
                  href={configuracion.AULA_VIRTUAL_URL || 'https://gruposercal.edu.pe/'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ingresar al Aula Virtual (Moodle)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {nombreSitio}. Todos los derechos reservados.</span>
          <span>Portal web administrable · Aula Virtual externa en Moodle</span>
        </div>
      </div>
    </footer>
  );
}

import Link from 'next/link';
import type { MenuItem } from '@/lib/types';

export function Header({
  nombreSitio,
  menus,
  aulaVirtualUrl,
}: {
  nombreSitio: string;
  menus: MenuItem[];
  aulaVirtualUrl: string;
}) {
  const headerMenus = menus.filter(
    (m) => m.ubicacion === 'Encabezado' && !m.texto.toLowerCase().includes('aula virtual')
  );

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label={nombreSitio}>
          <img
            src="/images/logo-sercal.png"
            alt={nombreSitio}
            className="brand-logo"
          />
        </Link>

        <nav className="nav-links" aria-label="Navegación principal">
          {headerMenus.map((item) => (
            <Link
              key={item.menuId}
              href={item.url}
              target={item.abrirNuevaPestana ? '_blank' : undefined}
              className="nav-link"
            >
              {item.texto}
            </Link>
          ))}
          <a
            href={aulaVirtualUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            Aula Virtual
          </a>
        </nav>
      </div>
    </header>
  );
}

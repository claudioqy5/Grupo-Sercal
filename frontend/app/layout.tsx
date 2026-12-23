import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { getConfiguracion } from '@/lib/api';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ChatbotWidget } from '@/components/ChatbotWidget';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'GRUPO SERCAL | Capacitación y Actualización Profesional',
    template: '%s | GRUPO SERCAL',
  },
  description:
    'Cursos, diplomados y especializaciones en Gestión Pública, Minería e Ingeniería, Ofimática y capacitación técnica con certificación verificable.',
  icons: {
    icon: '/images/logonavegador.png',
    shortcut: '/images/logonavegador.png',
    apple: '/images/logonavegador.png',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { configuracion, menus } = await getConfiguracion();
  const nombreSitio = configuracion.NOMBRE_SITIO || 'GRUPO SERCAL';
  const aulaVirtualUrl = configuracion.AULA_VIRTUAL_URL || 'https://gruposercal.edu.pe/';
  const chatbotActivo = configuracion.ASISTENTE_ACTIVO !== '0';

  return (
    <html lang="es" className={plusJakartaSans.variable}>
      <body>
        <Header nombreSitio={nombreSitio} menus={menus} aulaVirtualUrl={aulaVirtualUrl} />
        <main>{children}</main>
        <Footer nombreSitio={nombreSitio} configuracion={configuracion} menus={menus} />
        <ChatbotWidget nombre={configuracion.ASISTENTE_NOMBRE || 'Asistente Sercal'} activo={chatbotActivo} />
      </body>
    </html>
  );
}

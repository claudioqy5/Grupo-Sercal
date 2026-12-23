import type { MetadataRoute } from 'next';
import { API_URL, SITE_URL } from '@/lib/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/programas`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/verificar-certificado`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/nosotros`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/contacto`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/trabaja-con-nosotros`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/libro-reclamaciones`, changeFrequency: 'yearly', priority: 0.4 },
  ];

  try {
    const res = await fetch(`${API_URL}/api/public/sitemap`, { next: { revalidate: 3600 } });
    if (!res.ok) return base;
    const data = await res.json();

    const programas = (data.programas ?? []).map((p: { urlAmigable: string }) => ({
      url: `${SITE_URL}/programas/${p.urlAmigable}`,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    }));

    const paginas = (data.paginas ?? []).map((p: { urlAmigable: string }) => ({
      url: `${SITE_URL}/${p.urlAmigable}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

    return [...base, ...programas, ...paginas];
  } catch {
    return base;
  }
}

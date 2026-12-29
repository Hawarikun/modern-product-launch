import type { APIRoute } from 'astro';

const routes = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
];

export const GET: APIRoute = ({ site }) => {
  const baseUrl = (site?.toString() ?? 'https://modern-product-launch.vercel.app').replace(/\/$/, '');
  const lastmod = new Date().toISOString().split('T')[0];

  const urls = routes
    .map(
      ({ path, changefreq, priority }) => `  <url>
    <loc>${baseUrl}${path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};

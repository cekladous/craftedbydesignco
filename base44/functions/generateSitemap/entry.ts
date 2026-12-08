const BASE_URL = 'https://craftedbydesign.co';

// Only the six public pages belong here. Admin and the internal Sitemap
// viewer are intentionally excluded.
const PAGES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/Portfolio', changefreq: 'weekly', priority: '0.9' },
  { path: '/Capabilities', changefreq: 'monthly', priority: '0.8' },
  { path: '/Process', changefreq: 'monthly', priority: '0.8' },
  { path: '/About', changefreq: 'monthly', priority: '0.8' },
  { path: '/Contact', changefreq: 'weekly', priority: '0.9' },
];

Deno.serve(async () => {
  const today = new Date().toISOString().split('T')[0];

  let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n';
  sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  PAGES.forEach((page) => {
    sitemap += `  <url>\n`;
    sitemap += `    <loc>${BASE_URL}${page.path}</loc>\n`;
    sitemap += `    <lastmod>${today}</lastmod>\n`;
    sitemap += `    <changefreq>${page.changefreq}</changefreq>\n`;
    sitemap += `    <priority>${page.priority}</priority>\n`;
    sitemap += `  </url>\n`;
  });

  sitemap += '</urlset>';

  return new Response(sitemap, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400'
    }
  });
});
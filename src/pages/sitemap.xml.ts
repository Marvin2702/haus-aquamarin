import { routes, site, asset } from '../lib/routes'
export const prerender = true
export const GET = () =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      routes
        .filter((r) => !['404', 'checkout'].includes(r.page))
        .map((r) => '<url><loc>' + site + asset(r.path) + '</loc></url>')
        .join('\n') +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  )

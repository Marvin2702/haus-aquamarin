import { staging, site } from '../lib/routes'
export const prerender = true
export const GET = () =>
  new Response(
    'User-agent: *\n' + (staging ? 'Disallow: /\n' : 'Disallow: /api/\nSitemap: ' + site + '/sitemap.xml\n'),
    { headers: { 'Content-Type': 'text/plain;charset=utf-8' } },
  )

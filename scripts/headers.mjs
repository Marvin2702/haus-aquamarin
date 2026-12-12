import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// @astrojs/node standalone reads this staticHeaders map when starting up.
// Fail the build on an incompatible adapter rather than silently losing headers.
const file = 'dist/_headers.json'
const existing = JSON.parse(readFileSync(file, 'utf8'))
if (!Array.isArray(existing) || existing.length)
  throw Error('Review adapter static header format before release')
const client = 'dist/client'
const staging = readFileSync(join(client, 'robots.txt'), 'utf8').includes('Disallow: /\n')
const headersMap = []
for (const path of readdirSync(client, { recursive: true }).filter((p) => p.endsWith('index.html'))) {
  const html = readFileSync(join(client, path), 'utf8')
  const pathname = '/' + path.replaceAll('\\', '/').replace(/index\.html$/, '')
  const noindex = /<meta name="robots" content="noindex/.test(html)
  if (noindex !== (staging || pathname.endsWith('/buchung/'))) throw Error('Check indexing of ' + pathname)
  const hashes = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .filter((m) => m[1])
    .map((m) => "'sha256-" + createHash('sha256').update(m[1]).digest('base64') + "'")
  const csp =
    "default-src 'self'; base-uri 'none'; script-src 'self' " +
    hashes.join(' ') +
    "; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'"
  const headers = [
    { key: 'Content-Security-Policy', value: csp },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  ]
  if (noindex) headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' })
  if(html.includes('id="google-reviews"')) headers[0].value=headers[0].value.replace("img-src 'self' data:", "img-src 'self' data: https://*.googleusercontent.com")
  headersMap.push({ pathname, headers })
}
if (headersMap.length !== 80) throw Error('Unexpected page count ' + headersMap.length)
writeFileSync(file, JSON.stringify(headersMap))
console.log('Static header profiles:', headersMap.length, staging ? 'preview' : 'public')

import { build } from 'astro'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Keep this export separate from the local preview and the production server.
const origin = 'https://marvin2702.github.io'
const base = '/haus-aquamarin'
const outDir = './.work/pages'
const root = join(outDir, 'client')
Object.assign(process.env, {
  PUBLIC_PAGES_PREVIEW: 'true',
  PUBLIC_GOOGLE_REVIEWS: 'false',
  PUBLIC_DIRECT_BOOKING: 'false',
  PUBLIC_STAGING: 'true',
  PUBLIC_CONTACT_FORM: 'false',
  CONTACT_ENABLED: 'false',
  INVENTORY: 'fixture',
})
await build({
  site: origin,
  base,
  outDir,
  integrations: [
    {
      name: 'preview-404',
      hooks: {
        'astro:route:setup': ({ route }) => {
          if (route.component.endsWith('pages/404.astro')) route.prerender = true
        },
      },
    },
  ],
})

const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => !entry.isDirectory())
  .map((entry) =>
    join(entry.parentPath, entry.name)
      .slice(root.length + 1)
      .replaceAll('\\', '/'),
  )
const htmlFiles = files.filter((p) => p.endsWith('.html'))
if (htmlFiles.length !== 73 || !htmlFiles.includes('404.html')) throw Error('Expected 72 pages and 404.html')
for (const file of files) {
  if (
    !/^(?:_astro\/[\w.-]+\.(?:js|css|woff2)|[\w/-]+\.html|(?:photos\/)?[\w-]+\.webp|favicon\.png|robots\.txt|sitemap\.xml)$/.test(
      file,
    )
  )
    throw Error('Unexpected public file: ' + file)
}

function checkPath(path, file) {
  if (!path.startsWith('/')) return
  const clean = path.split(/[?#]/)[0]
  const target = clean.slice(base.length + 1) + (clean.endsWith('/') ? 'index.html' : '')
  if (!clean.startsWith(base + '/') || !files.includes(target)) throw Error(file + ' links to ' + path)
}
for (const file of htmlFiles) {
  const name = join(root, file)
  const html = readFileSync(name, 'utf8')
  if (!html.includes('noindex,nofollow') || /id="(?:contact|statistics)"/.test(html))
    throw Error('Not a preview: ' + file)
  if (file !== '404.html') {
    const expected = origin + base + '/' + file.replace(/index\.html$/, '')
    if (
      !html.includes('rel="canonical" href="' + expected + '"') ||
      /id="(?:demo-stay|review|direct|calendar)"|Beispiel testen|pages-demo/.test(html)
    )
      throw Error('Missing preview metadata: ' + file)
  }
  for (const [, path] of html.matchAll(/\s(?:src|href|data-src|data-photo)="([^"]+)"/g)) checkPath(path, file)
  for (const [, set] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const entry of set.split(',')) checkPath(entry.trim().split(/\s/)[0], file)
  }
  // Pages serves static files without the custom headers from the Node adapter.
  const hashes = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .filter((m) => m[1])
    .map(
      (m) => "'sha256-" + createHash('sha256').update(m[1].replaceAll('\r\n', '\n')).digest('base64') + "'",
    )
  const policy =
    "default-src 'self'; base-uri 'none'; script-src 'self' " +
    hashes.join(' ') +
    "; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; form-action 'none'; object-src 'none'; frame-src 'none'"
  const meta =
    '<meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '"><meta name="referrer" content="no-referrer">'
  writeFileSync(name, html.replace('<head>', '<head>' + meta))
}
writeFileSync(join(root, '.nojekyll'), '')
console.log('Verified', htmlFiles.length, 'HTML files for', origin + base + '/', 'in', root)

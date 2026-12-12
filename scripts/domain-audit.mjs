// Read-only audit of public canonical pages on the existing domain.
import { writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium } from 'playwright'
const domain = 'https://www.nordsee-buesum-fewo.de'
const read = async (path) => {
  const r = await fetch(domain + path, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw Error(path + ' ' + r.status)
  return { status: r.status, robots: r.headers.get('x-robots-tag'), html: await r.text() }
}
const robots = (await read('/robots.txt')).html
const map = (await read('/sitemap.xml')).html
const paths = [...map.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map((m) => new URL(m[1]))
  .filter((u) => u.origin === domain && !u.search && !u.hash)
  .map((u) => u.pathname)
const results = []
const b = await chromium.launch()
try {
  const page = await b.newPage({ javaScriptEnabled: false })
  await page.route('**/*', (r) => r.abort())
  for (const path of paths.slice(0, 20)) {
    const { status, robots: header, html } = await read(path)
    await page.setContent(html)
    const result = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name=description]')?.content?.length || 0,
      canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href'),
      languages: document.querySelectorAll('link[hreflang]').length,
      h1: document.querySelectorAll('h1').length,
      jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((e) => {
        try {
          const v = JSON.parse(e.textContent)
          return v['@type'] || 'graph'
        } catch {
          return 'invalid'
        }
      }),
      robots: document.querySelector('meta[name=robots]')?.content || null,
    }))
    results.push({ path, status, header, ...result })
    await wait(300)
  }
} finally {
  await b.close()
}
console.log(results.map((x) => [x.path, x.status, x.h1, x.languages, x.jsonld, x.robots, x.header]))
await writeFile(
  'docs/pruefung/domain.json',
  JSON.stringify({ domain, measured: new Date(), robots, results }, null, 2) + '\n',
)

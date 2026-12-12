/**
 * HTTP and parsed-document checks for a running local build. GET only.
 * node scripts/seo.mjs http://127.0.0.1:4332 [--public]
 * --public checks the local production configuration. It never deploys anything.
 */
import { chromium } from '@playwright/test'
import redirects from '../src/data/redirects.json' with { type: 'json' }

const args = process.argv.slice(2)
const live = args.includes('--public')
const address = args.find((arg) => !arg.startsWith('--')) || 'http://127.0.0.1:4321'
const root = new URL(address)
if (
  !['127.0.0.1', 'localhost', '[::1]'].includes(root.hostname) ||
  !['http:', 'https:'].includes(root.protocol) ||
  root.pathname !== '/' ||
  root.search ||
  root.hash ||
  root.username ||
  root.password ||
  args.filter((arg) => arg !== '--public').length > 1
)
  throw new Error('Expected local server root, e.g. http://127.0.0.1:4332 [--public]')

const domain = 'https://www.nordsee-buesum-fewo.de'
const languages = ['de', 'en', 'nl', 'da']
// Expected independently of getStaticPaths and of the sitemap generator.
const units = {
  saphir: ['Saphir', 60, 2, 4],
  rubin: ['Rubin', 60, 2, 4],
  opal: ['Opal', 55, 2, 4],
  tuerkis: ['Türkis', 57, 2, 4],
  topas: ['Topas', 76, 2, 5],
  bernstein: ['Bernstein', 35, 1, 2],
  smaragd: ['Smaragd', 28, 0, 2],
}
const paths = [
  '',
  'wohnungen',
  'vergleich',
  'kontakt',
  'reisefuehrer',
  'ueber-mich',
  'anreise',
  'langzeit',
  'faq',
  'impressum',
  'datenschutz',
  'bedingungen',
  'buchung',
  ...Object.keys(units).map((s) => 'wohnungen/' + s),
]
const route = (lang, path) => '/' + (lang === 'de' ? '' : lang + '/') + (path ? path + '/' : '')
const routes = languages.flatMap((lang) => paths.map((path) => ({ lang, path, url: route(lang, path) })))
const expectedMap = new Set(routes.filter((r) => r.path !== 'buchung').map((r) => domain + r.url))
const errors = []
const check = (ok, message) => {
  if (!ok) errors.push(message)
}
const report = {
  mode: live ? 'public' : 'preview',
  origin: root.origin,
  pages: 0,
  sitemap: 0,
  hrefLang: 0,
  schemas: 0,
  internalLinks: 0,
  images: 0,
  redirects: 0,
  oldFragments: 0,
  notFound: 0,
  noindexMeta: 0,
  noindexHttp: 0,
}
const docs = new Map()
const images = new Set()
const titles = new Set()
const indexDirectives = (value) =>
  String(value || '')
    .toLowerCase()
    .split(/[\s,]+/)
const get = async (path) => {
  const request = new URL(path, root)
  if (request.origin !== root.origin) throw new Error('Unexpected nonlocal request ' + request.href)
  return fetch(request, { redirect: 'manual', signal: AbortSignal.timeout(12000) })
}
async function batches(items, test) {
  for (let i = 0; i < items.length; i += 6) await Promise.all(items.slice(i, i + 6).map(test))
}

const browser = await chromium.launch()
try {
  const parser = await browser.newPage()
  // DOMParser sees the actual response before JavaScript, and does not execute page scripts.
  await parser.route('**/*', (route) => route.abort())
  const parse = (html) =>
    parser.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, 'text/html')
      const all = (selector, attr) =>
        Array.from(doc.querySelectorAll(selector), (el) =>
          attr ? el.getAttribute(attr) : el.textContent.trim(),
        )
      return {
        lang: doc.documentElement.lang,
        title: all('title'),
        h1: all('main h1'),
        canon: all('link[rel="canonical"]', 'href'),
        robots: all('meta[name="robots"]', 'content'),
        description: all('meta[name="description"]', 'content'),
        og: all('meta[property="og:url"]', 'content'),
        alt: Array.from(doc.querySelectorAll('link[rel=alternate][hreflang]'), (el) => [
          el.hreflang,
          el.getAttribute('href'),
        ]),
        schemas: all('script[type="application/ld+json"]'),
        links: all('a[href]', 'href'),
        ids: all('[id]', 'id'),
        photos: [
          ...all('img[src]', 'src'),
          ...all('img[srcset]', 'srcset').flatMap((set) =>
            set.split(',').map((part) => part.trim().split(/\s+/)[0]),
          ),
          ...all('dialog li[data-src]', 'data-src'),
        ],
        missingAlts: doc.querySelectorAll('img[src]:not([alt])').length,
        missingCaptions: all('dialog li[data-src]').filter((label) => !label).length,
      }
    }, html)

  const robots = await get('/robots.txt')
  const rules = (await robots.text()).split(/\r?\n/).map((s) => s.trim())
  check(
    robots.status === 200 &&
      robots.headers.get('content-type')?.includes('text/plain') &&
      rules.includes('User-agent: *'),
    'robots.txt missing or invalid',
  )
  if (live) {
    check(
      !rules.includes('Disallow: /') && rules.includes('Disallow: /api/'),
      'robots.txt should allow pages and block /api/',
    )
    check(rules.includes('Sitemap: ' + domain + '/sitemap.xml'), 'robots.txt missing canonical sitemap')
  } else check(rules.includes('Disallow: /'), 'robots.txt should block the preview')

  const sitemap = await get('/sitemap.xml')
  check(sitemap.status === 200 && sitemap.headers.get('content-type')?.includes('xml'), 'Missing sitemap XML')
  const locations = await parser.evaluate(
    (xml) => {
      const doc = new DOMParser().parseFromString(xml, 'application/xml')
      if (
        doc.querySelector('parsererror') ||
        doc.documentElement.localName !== 'urlset' ||
        doc.documentElement.namespaceURI !== 'http://www.sitemaps.org/schemas/sitemap/0.9'
      )
        return []
      return Array.from(doc.querySelectorAll('urlset > url > loc'), (el) => el.textContent.trim())
    },
    await sitemap.text(),
  )
  report.sitemap = locations.length
  check(new Set(locations).size === locations.length, 'Duplicate URL in sitemap')
  for (const loc of locations) check(expectedMap.has(loc), 'Unexpected sitemap URL ' + loc)
  for (const loc of expectedMap) check(locations.includes(loc), 'Missing sitemap URL ' + loc)

  await batches(routes, async ({ lang, path, url }) => {
    const res = await get(url)
    check(
      res.status === 200 && res.headers.get('content-type')?.includes('text/html'),
      url + ' expected HTML, got ' + res.status,
    )
    const doc = await parse(await res.text())
    docs.set(url, doc)
    report.pages++
    const canonical = domain + url
    check(doc.lang === lang, url + ' html language')
    check(
      doc.title.length === 1 &&
        doc.title[0] &&
        !doc.title[0].includes('undefined') &&
        !titles.has(lang + '/' + doc.title[0]),
      url + ' invalid or repeated title',
    )
    titles.add(lang + '/' + doc.title[0])
    check(doc.h1.length === 1 && doc.h1[0], url + ' expected one nonempty H1 in main')
    check(doc.description.length === 1 && doc.description[0], url + ' missing description')
    check(doc.canon.length === 1 && doc.canon[0] === canonical, url + ' incorrect canonical')
    check(doc.og.length === 1 && doc.og[0] === canonical, url + ' incorrect Open Graph URL')
    const alternates = new Map(doc.alt)
    check(doc.alt.length === languages.length + 1, url + ' wrong number of alternate links')
    for (const l of [...languages, 'x-default']) {
      const expected = domain + route(l === 'x-default' ? 'de' : l, path)
      check(alternates.get(l) === expected, url + ' missing or wrong hreflang ' + l)
      report.hrefLang++
    }
    const meta = indexDirectives(doc.robots[0])
    const http = indexDirectives(res.headers.get('x-robots-tag'))
    if (meta.includes('noindex')) report.noindexMeta++
    if (http.includes('noindex')) report.noindexHttp++
    const hidden = !live || path === 'buchung'
    check(
      doc.robots.length === 1 &&
        (hidden
          ? meta.includes('noindex') && !meta.includes('index')
          : meta.includes('index') && !meta.includes('noindex') && !http.includes('noindex')),
      url + ' invalid robots rules',
    )
    check(new Set(doc.ids).size === doc.ids.length, url + ' duplicate ID')
    check(!doc.missingAlts && !doc.missingCaptions, url + ' missing alt attribute or gallery caption')
    for (const src of doc.photos) {
      check(src.startsWith('/') && !src.startsWith('//'), url + ' nonlocal image ' + src)
      if (src.startsWith('/') && !src.startsWith('//')) images.add(src)
    }
    const slug = path.split('/')[1]
    const unit = units[slug]
    if (unit)
      check(
        doc.photos
          .filter((src) => src.startsWith('/photos/'))
          .every((src) => src.startsWith('/photos/' + slug + '-')),
        url + ' shows a different apartment',
      )
    check(doc.schemas.length === (path === 'buchung' ? 0 : 1), url + ' missing or repeated JSON-LD')
    for (const block of doc.schemas) {
      let schema
      try {
        schema = JSON.parse(block)
      } catch {
        errors.push(url + ' invalid JSON-LD')
        continue
      }
      report.schemas++
      check(
        schema?.url === canonical && schema?.description === doc.description[0],
        url + ' mismatched structured description',
      )
      if (!unit && path) {
        check(
          schema.inLanguage === lang && schema.isPartOf?.url === domain + '/',
          url + ' webpage language or parent',
        )
        if (path === 'ueber-mich')
          check(
            schema['@type'] === 'AboutPage' &&
              schema.mainEntity?.['@type'] === 'Person' &&
              schema.mainEntity.name.includes('Iris'),
            url + ' host',
          )
        if (path === 'wohnungen' || path === 'vergleich')
          check(
            schema.mainEntity?.itemListElement?.length === Object.keys(units).length,
            url + ' incomplete apartments',
          )
        continue
      }
      check(
        schema.mainEntityOfPage?.inLanguage === lang && schema.petsAllowed === true,
        url + ' language or pets',
      )
      if (unit)
        check(
          schema.containedInPlace?.['@id'] === domain + '/#haus-aquamarin' && schema.photo?.length > 0,
          url + ' missing house or photos',
        )
      else check(schema.containsPlace?.length === Object.keys(units).length, url + ' missing units')
      check(
        schema?.['@context'] === 'https://schema.org' &&
          schema?.['@type'] === (unit ? 'Apartment' : 'LodgingBusiness') &&
          schema.url === canonical &&
          schema.name?.includes(unit ? unit[0] : 'Haus Aquamarin') &&
          schema.description === doc.description[0],
        url + ' JSON-LD identity',
      )
      check(
        schema.address?.['@type'] === 'PostalAddress' &&
          schema.address?.streetAddress === 'Große Tiefe 31' &&
          schema.address?.addressLocality === 'Büsum' &&
          schema.address?.postalCode === '25761' &&
          schema.address?.addressCountry === 'DE',
        url + ' JSON-LD address',
      )
      check(
        schema.image?.startsWith(domain + '/') && doc.photos.includes(schema.image.slice(domain.length)),
        url + ' JSON-LD image',
      )
      if (unit)
        check(
          schema.numberOfBedrooms === unit[2] &&
            schema.occupancy?.maxValue === unit[3] &&
            schema.floorSize?.value === unit[1] &&
            schema.floorSize?.unitCode === 'MTK',
          url + ' mismatched bedroom count, occupancy or area',
        )
    }
  })

  for (const [url, doc] of docs)
    for (const href of doc.links) {
      if (!href || href === '#') {
        errors.push(url + ' empty link')
        continue
      }
      const target = new URL(href, new URL(url, root))
      if (target.origin !== root.origin && target.origin !== domain) continue
      const to = docs.get(target.pathname)
      report.internalLinks++
      check(
        to && (!target.hash || to.ids.includes(decodeURIComponent(target.hash.slice(1)))),
        url + ' bad link ' + href,
      )
    }
  await batches([...images], async (src) => {
    const res = await get(src)
    check(res.status === 200 && res.headers.get('content-type')?.startsWith('image/'), 'Missing image ' + src)
    await res.body?.cancel()
    report.images++
  })

  const historicProfile = await get('/ueber-mich')
  check(
    historicProfile.status === 200 &&
      (await historicProfile.text()).includes('rel="canonical" href="' + domain + '/ueber-mich/"'),
    'Former profile must open the canonical host page',
  )
  for (const slug of Object.keys(units)) {
    check(redirects['/' + slug] === '/wohnungen/' + slug + '/', 'Missing historic apartment: ' + slug)
    check(
      redirects['/buchen-' + slug] === '/wohnungen/' + slug + '/#buchen-' + slug,
      'Missing historic booking link: ' + slug,
    )
  }
  check(
    !redirects['/ueber-mich'] && redirects['/apartments'] === '/wohnungen/',
    'Missing historic directory or contact page',
  )
  await batches(Object.entries(redirects), async ([path, expected]) => {
    const res = await get(path)
    const location = new URL(res.headers.get('location') || '/missing', root)
    const target = docs.get(location.pathname)
    check(
      res.status === 301 && location.href === root.origin + expected,
      path + ' expected direct 301 to ' + expected,
    )
    check(
      target && (!location.hash || target.ids.includes(decodeURIComponent(location.hash.slice(1)))),
      path + ' wrong target or fragment ' + location.href,
    )
    report.redirects++
  })

  for (const lang of languages)
    for (const path of ['404', 'unbekannte-seite-qa']) {
      const url = route(lang, path)
      const res = await get(url)
      const doc = await parse(await res.text())
      check(res.status === 404, url + ' expected 404, got ' + res.status)
      check(
        doc.lang === lang &&
          doc.h1.length === 1 &&
          indexDirectives(doc.robots[0]).includes('noindex') &&
          doc.links.includes(route(lang, 'wohnungen')) &&
          doc.links.includes(route(lang, 'kontakt')),
        url + ' 404 language, robots or recovery links',
      )
      report.notFound++
    }

  // Fragments are not sent to the server. Validate browser handling separately.
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await page.route('**/*', (route) => {
    const request = route.request()
    return request.method() === 'GET' && new URL(request.url()).origin === root.origin
      ? route.continue()
      : route.abort()
  })
  const contact = {
    Kontakt: 'kontakt',
    agb: 'bedingungen',
    AGBundBuchungsbedingungen: 'bedingungen',
    Datenschutzerklaerung: 'datenschutz',
    Impressum: 'impressum',
  }
  for (const [fragment, key] of Object.entries(contact)) {
    try {
      await page.goto(root.origin + '/ueber-mich#' + fragment)
      await page.waitForURL((u) => u.pathname === '/' + key + '/', { timeout: 3000 })
      check(await page.locator('main h1').isVisible(), 'Missing content after #' + fragment)
    } catch {
      errors.push('Failed transition from /ueber-mich#' + fragment)
    }
    report.oldFragments++
  }
  for (const slug of Object.keys(units)) {
    const hash = '#buchen-' + slug
    await page.goto(root.origin + '/' + slug + hash)
    check(
      page.url() === root.origin + '/wohnungen/' + slug + '/' + hash &&
        (await page.locator(hash).isVisible()),
      'Failed apartment link ' + slug + hash,
    )
    report.oldFragments++
  }
} finally {
  await browser.close()
}

console.log(JSON.stringify({ ...report, errors }, null, 2))
if (errors.length) process.exitCode = 1

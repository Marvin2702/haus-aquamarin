import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
await mkdir('.work', { recursive: true })
const origin = process.env.AQ_TEST_ORIGIN || 'http://127.0.0.1:4322'
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error('Local test server required')
const browser = await chromium.launch()
const runs = [],
  failures = [],
  external = [],
  log = []
const all = process.argv.includes('--all')
const widths = [320, 390, 430, 768, 1024, 1440]
const labels = ['de', 'en', 'nl', 'da']
async function inspect(p, key, lang) {
  for (const w of widths) {
    await p.setViewportSize({ width: w, height: w === 320 ? 568 : 844 })
    for (const z of [100, 200]) {
      const r = await p.evaluate(async (z) => {
        document.documentElement.style.fontSize = z + '%'
        await document.fonts.ready
        const width = innerWidth,
          height = innerHeight
        const box = (el) => el?.getBoundingClientRect()
        const issues = []
        const near = (a, b, t) => {
          const first = box(document.querySelector(a)),
            second = box(document.querySelector(b))
          if (
            first?.width &&
            second?.width &&
            first.bottom > second.top + 2 &&
            first.top < second.bottom - 2 &&
            first.left < second.right - 2 &&
            first.right > second.left + 2
          )
            issues.push('overlap:' + t)
        }
        const names = (node) => node.id || String(node.className || node.nodeName).split(' ')[0]
        const scroll = document.documentElement.scrollWidth - width
        if (scroll > 1) issues.push('scroll:' + scroll)
        // The comparison and its synchronized sticky heading scroll together.
        // Both viewports must fit the page, and individual cells must still fit.
        const comparison = document.querySelector('#wohnungen:has([data-layout=compare][aria-pressed=true])')
        const tracks = []
        if (comparison) {
          const matrix = comparison.querySelector('.apartment-tiles')
          const strip = comparison.querySelector('.compare-sticky [data-compare-strip]')
          if (matrix && ['auto', 'scroll'].includes(getComputedStyle(matrix).overflowX)) {
            tracks.push(matrix)
            if (strip && getComputedStyle(strip).overflowX === 'hidden') tracks.push(strip)
          }
        }
        for (const node of document.querySelectorAll(
          'body *:not(svg):not(path):not(script):not(link):not(option):not(style)',
        )) {
          const r = box(node)
          if (!r.height || !r.width || node.closest('.skip') || node.tagName === 'IMG') continue
          const track = tracks.find((el) => el !== node && el.contains(node))
          const left = track ? box(track).left + track.clientLeft - track.scrollLeft : 0
          const right = track ? left + track.scrollWidth : width
          if (r.right > right + 1 || r.left < left - 1) issues.push('bounds:' + names(node))
          const innerOverflow = node.scrollWidth - node.clientWidth
          if (
            innerOverflow > 3 &&
            !tracks.includes(node) &&
            !(node.matches('header .mast') && innerOverflow === 10) &&
            node.clientWidth > 0 &&
            !['INPUT', 'SELECT', 'TEXTAREA'].includes(node.tagName) &&
            !node.classList.contains('photo')
          )
            issues.push('inner:' + names(node))
        }
        near('.brand', '.lang', 'brand/language')
        near('.brand', '#links', 'brand/nav')
        near('#links', '.lang', 'nav/language')
        near('.lang', '#menu', 'lang/menu')
        near('.headline a', '.slides', 'view/controls')
        near('.headline p:not(.eyebrow)', '.slides', 'subtitle/controls')
        near('.bar', '.slides', 'finder/controls')
        if (z === 100 && document.querySelector('.hero')) {
          const btn = box(document.querySelector('.bar .btn'))
          if (btn.bottom > height + 1) issues.push('firstview:' + Math.round(btn.bottom))
        }
        const size = document.querySelector('.price-row b')
        if (size)
          for (const e of document.querySelectorAll('.price-row b,.sum strong')) {
            const r = box(e)
            if (
              r.height &&
              /\d/.test(e.textContent) &&
              r.height > 1.8 * parseFloat(getComputedStyle(e).fontSize)
            )
              issues.push('priceWrap:' + names(e))
          }
        return [...new Set(issues)]
      }, z)
      const record = { lang, key, w, z, issues: r }
      runs.push(record)
      if (r.length) failures.push(record)
    }
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await p.evaluate(() => (document.documentElement.style.fontSize = '100%'))
}
try {
  await Promise.all(
    labels.map(async (lang) => {
      const prefix = lang === 'de' ? '/' : '/' + lang + '/'
      const c = await browser.newContext({ viewport: { width: 390, height: 844 } })
      await c.routeWebSocket('**/*', () => {})
      await c.route('**/*', (route) => {
        const req = route.request(),
          u = new URL(req.url())
        if (
          u.origin !== origin ||
          !['GET', 'POST'].includes(req.method()) ||
          (req.method() === 'POST' && !['/api/search', '/api/quote'].includes(u.pathname))
        ) {
          external.push(u.pathname)
          return route.abort()
        }
        return route.continue()
      })
      const p = await c.newPage()
      p.setDefaultTimeout(7500)
      p.on('pageerror', (err) => log.push(err.message))
      const go = async (path) => {
        await p.goto(origin + prefix + path)
        await p.evaluate(() => document.fonts.ready)
      }
      await go('vergleich/')
      await inspect(p, 'comparison', lang)
      await go('')
      await inspect(p, 'home', lang)
      await p.click('#group')
      await p.selectOption('[name=dogs]', '1')
      await p.evaluate(() => document.querySelectorAll('details.extra').forEach((e) => (e.open = true)))
      await inspect(p, 'party', lang)
      await p.click('#apply')
      await p.fill('[name=arrival]', '2026-12-14')
      await p.fill('[name=departure]', '2026-12-19')
      await p.click('#search [type=submit]')
      await p.waitForSelector('.card .sum')
      await p.evaluate(() => document.querySelectorAll('.card details').forEach((e) => (e.open = true)))
      await inspect(p, 'results', lang)
      await p.click('[data-layout=compare]')
      await p.waitForSelector('[data-layout=compare][aria-pressed=true]')
      await inspect(p, 'comparison-results', lang)
      await p.click('[data-choose-homes]')
      await p.waitForSelector('#compare-picker[open]')
      await inspect(p, 'compare-picker', lang)
      await p.keyboard.press('Escape')
      await p.click('[data-layout=grid]')
      const slugs = all ? ['rubin', 'opal', 'topas', 'smaragd', 'bernstein', 'tuerkis', 'saphir'] : ['saphir']
      for (const slug of slugs) {
        await go('wohnungen/' + slug + '/')
        await p.waitForSelector('.unit .sum')
        await p.click('#calendar summary')
        await p.waitForSelector('.night-grid .day')
        await p.click('[data-open-date=arrival]')
        await p.waitForSelector('#date-picker [data-rate]')
        await inspect(p, 'picker-' + slug, lang)
        await p.keyboard.press('Escape')
        await inspect(p, 'detail-' + slug, lang)
      }
      await p.click('.gallery .all')
      await inspect(p, 'gallery', lang)
      await p.keyboard.press('Escape')
      await p.click('[data-price] .btn')
      await p.waitForSelector('#review input')
      await inspect(p, 'checkout', lang)
      await go('kontakt/')
      await inspect(p, 'contact', lang)
      await go('ueber-mich/')
      await inspect(p, 'about', lang)
      await c.close()
    }),
  )
} finally {
  await browser.close()
}
await writeFile('.work/reflow-results.json', JSON.stringify({ runs, failures, external, log }, null, 2))
const byKey = new Map()
for (const x of failures) {
  const k = x.key.startsWith('detail') ? 'detail' : x.key
  const key = [k, x.z].join(' ')
  if (!byKey.has(key)) byKey.set(key, new Set())
  for (const i of x.issues) byKey.get(key).add(i)
}
console.log({ runs: runs.length, failures: failures.length, external, log })
for (const [k, v] of byKey) console.log(k, [...v].join(' '))

if (failures.length || external.length || log.length) process.exitCode = 1

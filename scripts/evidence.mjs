import { chromium } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
const base = new URL(process.argv[2] || 'http://127.0.0.1:4322')
if (!['localhost', '127.0.0.1'].includes(base.hostname)) throw Error('Local evidence server only')
const out = 'docs/pruefung'
mkdirSync(out, { recursive: true })
const runs = []
try {
  for (const width of [1440, 768, 320, 390, 390, 390, 390, 390]) {
    const height = width === 320 ? 568 : width <= 390 ? 844 : 1024
    const context = await browser.newContext({
      locale: 'de-DE',
      timezoneId: 'Europe/Berlin',
      viewport: { width, height },
      deviceScaleFactor: 1,
      hasTouch: width < 1000,
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.setDefaultTimeout(9500)
    await page.addInitScript(() => {
      window.metrics = { lcp: 0, cls: 0, longestEvent: 0 }
      for (const [type, cb] of [
        ['largest-contentful-paint', (e) => (window.metrics.lcp = Math.round(e.startTime))],
        [
          'layout-shift',
          (e) => {
            if (!e.hadRecentInput) window.metrics.cls += e.value
          },
        ],
        [
          'event',
          (e) => {
            if (e.interactionId)
              window.metrics.longestEvent = Math.max(window.metrics.longestEvent, e.duration)
          },
        ],
      ]) {
        new PerformanceObserver((list) => list.getEntries().forEach(cb)).observe({
          type,
          buffered: true,
          durationThreshold: 16,
        })
      }
    })
    const shot = async (label) => {
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(200)
      await page.screenshot({ path: out + '/' + label + '.png' })
    }
    await page.goto(base.href)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(450)
    const bytes = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource')
      const sum = (items) => items.reduce((a, e) => a + e.encodedBodySize, 0)
      return {
        js: sum(resources.filter((e) => e.name.endsWith('.js'))),
        images: sum(resources.filter((e) => e.initiatorType === 'img')),
        total: sum([...resources, ...performance.getEntriesByType('navigation')]),
      }
    })
    if (width !== 390 || !runs.length) await shot('start-' + width)
    const home = await page.evaluate(() => ({ ...window.metrics }))
    await page.locator('[name=arrival]').fill('2026-12-14')
    await page.locator('[name=departure]').fill('2026-12-17')
    await page.click('#group')
    await page.selectOption('[name=dogs]', '1')
    if (width === 390 && !runs.length) await shot('gaeste')
    await page.click('#apply')
    await page.click('#search [type=submit]')
    await page.waitForSelector('[data-slug=saphir] .sum')
    await page.waitForTimeout(200)
    assert.match(await page.locator('#report').innerText(), /Testdaten/)
    if (width === 390) {
      const entry = await page.evaluate(() => window.metrics)
      runs.push({
        lcpMs: home.lcp,
        cls: home.cls,
        longestRecordedEventMs: entry.longestEvent,
        encodedBytes: bytes,
      })
    }
    if (width === 390 && runs.length === 1) {
      await shot('ergebnis')
      await page.click('[data-slug=saphir] .photo')
      await shot('saphir')
      await page.click('[data-slug=saphir] [data-price] .btn')
      await page.waitForSelector('#review input')
      assert.match(await page.locator('#review').innerText(), /483,40/)
      await shot('preis')
      await page.evaluate(() =>
        window.scrollTo(
          0,
          document.documentElement.scrollHeight - document.querySelector('footer').offsetHeight - innerHeight,
        ),
      )
      await shot('storno')
      await page.click('.checkout .back')
      await page.locator('[name=departure]').fill('2027-01-01')
      await page.locator('[name=arrival]').fill('2026-12-29')
      await page.click('#search [type=submit]')
      await page.waitForSelector('#alternatives button')
      await shot('alternative')
    }
    assert.deepEqual(errors, [])
    await context.close()
  }
  const report = {
    browser: 'Chromium ' + browser.version(),
    viewport: '390x844',
    setup:
      'Local fixture server. Cold browser contexts. No network or CPU throttling. Initial LCP and CLS, longest recorded interaction during the initial search. 0 ms denotes no Event Timing entry >=16 ms. No field data.',
    runs,
  }
  writeFileSync(out + '/labor.json', JSON.stringify(report, null, 2))
  console.log(report)
} finally {
  await browser.close()
}

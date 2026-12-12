// Exercise a local, read-only release with the public house inventory. Never book or email.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
const [origin, arrival, departure] = process.argv.slice(2)
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
assert([arrival, departure].every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) && departure > arrival)
const browser = await chromium.launch()
try {
  const context = await browser.newContext({
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await context.route('**/*', (route) => {
    const req = route.request()
    const u = new URL(req.url())
    if (
      u.origin === origin &&
      ((req.method() === 'GET' && !u.pathname.startsWith('/api/')) ||
        (req.method() === 'POST' && u.pathname === '/api/search'))
    )
      return route.continue()
    errors.push(req.method() + ' ' + u.pathname)
    return route.abort()
  })
  await page.goto(origin)
  await page.click('#group')
  await page.selectOption('[name=dogs]', '1')
  await page.click('#apply')
  await page.fill('[name=arrival]', arrival)
  const pending = page.waitForResponse('**/api/search')
  await page.fill('[name=departure]', departure)
  const response = await pending
  assert.equal(response.status(), 200)
  const data = await response.json()
  assert.equal(data.source, 'live')
  assert.equal(data.results.length, 7)
  await page.locator('.apartment-tile[data-status]').first().waitFor()
  const records = []
  for (const { slug, status, price } of data.results) {
    const tile = page.locator('.apartment-tile[data-slug="' + slug + '"]')
    assert.equal(await tile.getAttribute('data-status'), status)
    if (price) {
      const formatted = new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }).format(
        (price.total ?? price.stay) / 100,
      )
      assert.equal(await tile.locator('[data-summary] strong').textContent(), formatted)
      assert.equal(await tile.locator('[data-price] .btn').getAttribute('href'), '/kontakt/')
      assert.equal(price.dogs, 4600)
    }
    records.push({ slug, status, stayCents: price?.stay, totalCents: price?.total })
  }
  const visible = await page.locator('body').innerText()
  assert(!/Beispiel testen|Buchung simulieren|Testdaten|Vorschau/.test(visible))
  assert.deepEqual(errors, [])
  assert(records.some((row) => row.status === 'available'))
  await page.evaluate(() => document.fonts.ready)
  await page
    .locator('.apartment-tile img')
    .first()
    .evaluate((img) => img.decode())
  await page.locator('[name=departure]').blur()
  await page.screenshot({ path: 'docs/pruefung/live-mobil.png' })
  await page.click('[data-layout=compare]')
  await page.locator('[data-compare-fact=area]').first().waitFor()
  assert.equal(await page.locator('.apartment-tile').count(), 7)
  assert.equal(
    await page.locator('[data-summary] strong').count(),
    records.filter((row) => row.stayCents).length,
  )
  await page.locator('#wohnungen').evaluate((el) => el.scrollIntoView())
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.querySelectorAll('.apartment-tile img'))
        .slice(0, 3)
        .map((i) => i.decode()),
    ),
  )
  await page.screenshot({ path: 'docs/pruefung/live-vergleich.png' })
  await page.click('[data-layout=grid]')
  await page.setViewportSize({ width: 1440, height: 1070 })
  await page.mouse.move(1410, 990)
  await page.evaluate(() => scrollTo(0, 0))
  await page.screenshot({ path: 'docs/pruefung/live-desktop.png' })
  const evidence = {
    time: new Date().toISOString(),
    mode: 'read-only local production UI with live house inventory',
    arrival,
    departure,
    adults: 2,
    dogs: 1,
    records,
  }
  writeFileSync('docs/pruefung/live-suche.json', JSON.stringify(evidence, null, 2) + '\n')
  console.log(evidence)
} finally {
  await browser.close()
}

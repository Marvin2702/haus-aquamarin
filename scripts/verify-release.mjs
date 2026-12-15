import { build } from 'astro'
import { chromium } from 'playwright'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { calculate } from '../src/server/pricing.ts'
import { units, langs } from '../src/lib/contract.ts'
import { bookingCopy } from '../src/lib/booking-copy.ts'
const direct = process.argv.includes('--direct')
const port = direct ? '4372' : '4371'
const root = resolve('.work', direct ? 'release-direct' : 'release-inquiry')
const origin = 'http://127.0.0.1:' + port
const app = process.cwd()
Object.assign(process.env, {
  PUBLIC_STAGING: 'false',
  PUBLIC_DIRECT_BOOKING: String(direct),
  PUBLIC_PAGES_PREVIEW: 'false',
  DIRECT_WRITE: 'disabled',
  INVENTORY: 'live',
  PUBLIC_GOOGLE_REVIEWS: 'false',
  GOOGLE_REVIEWS_ENABLED: 'false',
  PUBLIC_CONTACT_FORM: 'false',
  CONTACT_ENABLED: 'false',
  BOOKING_ORIGIN: origin,
  HOST: '127.0.0.1',
  PORT: port,
})
await build({ outDir: root + '/dist', logLevel: 'error' })
process.chdir(root)
await import(pathToFileURL(app + '/scripts/headers.mjs').href)
process.chdir(app)
const paths = readdirSync(root + '/dist/client', { recursive: true })
const html = paths
  .filter((p) => p.endsWith('index.html'))
  .map((p) => readFileSync(root + '/dist/client/' + p, 'utf8'))
assert.equal(html.length, 80)
assert.equal(html.filter((h) => h.includes('content="index,follow"')).length, 76)
assert(!paths.some((p) => /pages-demo|sqlite|\.env|\.map$/.test(p)))
for (const h of html) {
  assert(!/id="demo-stay"|class="pages-note"|id="review"|id="contact"|marvin2702\.github\.io/.test(h))
}
assert.equal(html.filter((h) => h.includes('id="direct"')).length, direct ? 4 : 0)
const child = spawn(process.execPath, ['dist/server/entry.mjs'], {
  cwd: root,
  windowsHide: true,
  stdio: 'ignore',
})
let browser
try {
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw Error('Release server stopped')
    try {
      const r = await fetch(origin + '/')
      if (r.ok) break
    } catch {}
    await wait(150)
  }
  for (const path of ['booking', 'quote', 'direct', 'contact', 'reviews']) {
    const payload =
      path === 'direct'
        ? { action: 'offer', data: { slug: 'saphir', trip: {} } }
        : path === 'reviews'
          ? { language: 'de' }
          : {}
    const reply = await fetch(origin + '/api/' + path, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    assert.equal(reply.status, path === 'direct' && direct ? 503 : path === 'contact' ? 400 : 403)
  }
  browser = await chromium.launch()
  for (const [i, lang] of langs.entries())
    for (const chosen of Object.keys(units)) {
      const page = await browser.newPage({
        viewport: { width: [320, 390, 430, 1024][i], height: 850 },
        reducedMotion: 'reduce',
      })
      const prefix = lang === 'de' ? '/' : '/' + lang + '/'
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.setDefaultTimeout(7500)
      const trip = {
        arrival: '2026-12-14',
        departure: '2026-12-17',
        adults: 2,
        teens: 0,
        children: 0,
        infants: 0,
        dogs: 1,
        linen: 0,
        towels: 0,
        cot: 0,
        chair: 0,
        exempt: 0,
        reduced: 0,
      }
      const calculateAt = (base) => calculate(trip, base, new Date('2026-12-09T12:00:00+01:00'))
      const price = calculateAt(33000)
      let amount = 0
      let fields
      const quote = {
        id: 'isolated',
        token: 'not-a-real-offer',
        slug: chosen,
        source: 'live',
        trip,
        price,
        expires: new Date(Date.now() + 900000).toISOString(),
      }
      await page.route('**/*', async (r) => {
        const target = new URL(r.request().url())
        if (target.origin !== origin) {
          errors.push('external')
          return r.abort()
        }
        if (!target.pathname.startsWith('/api/')) return r.continue()
        const { action, data } = r.request().postDataJSON()
        if (target.pathname === '/api/search')
          return r.fulfill({
            json: {
              source: 'live',
              results: Object.keys(units).map((slug) =>
                slug === chosen ? { slug, status: 'available', price } : { slug, status: 'occupied' },
              ),
            },
          })
        if (direct && target.pathname === '/api/direct') {
          if (action === 'offer') {
            assert.equal(data.slug, chosen)
            assert.deepEqual(data.trip, trip)
            return r.fulfill({ json: quote })
          }
          if (action === 'submit') {
            amount++
            fields = data.guest
            assert.equal(data.accepted, true)
            assert.equal(data.version, price.version)
            if (amount === 1)
              return r.fulfill({
                json: {
                  id: 'isolated',
                  status: 'changed',
                  quote: { ...quote, price: calculateAt(33100), id: 'isolated-2' },
                },
              })
            return r.fulfill({ json: { id: 'isolated-2', status: 'pending' } })
          }
          if (action === 'status')
            return r.fulfill({
              json: {
                id: 'isolated-2',
                status: 'confirmed',
                payment: 'open',
                notification: 'accepted',
                quote: { ...quote, id: 'isolated-2', price: calculateAt(33100) },
              },
            })
        }
        errors.push(target.pathname)
        return r.abort()
      })
      await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'))
      await page.goto(origin + prefix)
      await page.locator('[name=arrival]').fill(trip.arrival)
      await page.locator('[name=departure]').fill(trip.departure)
      await page.click('#group')
      await page.selectOption('[name=dogs]', '1')
      await page.click('#apply')
      await page.click('#search [type=submit]')
      await page.locator('[data-slug=' + chosen + '] [data-price] .btn').click()
      if (direct) {
        const b = bookingCopy(lang)
        await page.waitForSelector('#direct form')
        assert.equal(await page.locator('#direct button[type=submit]').innerText(), b.order)
        if (lang === 'de' && chosen === 'saphir')
          await page.screenshot({ path: 'docs/pruefung/direkt-formular.png', fullPage: true })
        for (const [k, v] of Object.entries({
          firstName: 'Test',
          lastName: 'Test',
          email: 'guest@example.invalid',
          street: 'Test 1',
          phone: '00000000',
          country: 'DE',
          postalCode: '00000',
          location: 'Test',
          arrivalTime: '15:45',
        }))
          await page.locator('#direct [name=' + k + ']').fill(v)
        await page.check('#direct [type=checkbox]')
        await page.click('#direct [type=submit]')
        await page.waitForSelector('#direct .notice')
        assert.equal(await page.isChecked('#direct [type=checkbox]'), false)
        assert.equal(await page.inputValue('#direct [name=email]'), 'guest@example.invalid')
        const departure = page.locator('#search [name=departure]')
        const edit = '2026-12-18'
        await departure.fill(edit)
        assert(await page.locator('#direct form').isHidden())
        await departure.fill(trip.departure)
        assert(await page.locator('#direct form').isVisible())
        assert.equal(fields.language, lang)
        assert(!page.url().includes('example.invalid'))
        assert(await page.evaluate(() => !JSON.stringify(sessionStorage).includes('guest@example.invalid')))
        await page.check('#direct [type=checkbox]')
        await page.click('#direct [type=submit]')
        await page.getByText(b.pending, { exact: true }).waitFor()
        const status = page.locator('#direct[data-submitted]:not([inert])')
        const stay = await status.locator('[data-booking-stay]').innerText()
        assert(stay.includes(units[chosen].name) && stay.includes('17'))
        async function editDuringStatus() {
          await departure.fill(edit)
          assert(await status.getByText('HA-isolated-2', { exact: true }).isVisible())
          assert.equal(await status.locator('[data-booking-stay]').innerText(), stay)
          assert.equal(await status.locator('form').count(), 0)
          assert(await status.getByRole('button', { name: b.check }).isEnabled())
        }
        await editDuringStatus()
        await page.reload()
        await page.getByText(b.confirmed, { exact: true }).waitFor()
        await editDuringStatus()
        await status.getByRole('button', { name: b.check }).click()
        await page.getByText(b.confirmed, { exact: true }).waitFor()
        assert.equal(await status.locator('[data-booking-stay]').innerText(), stay)
        assert.equal(amount, 2)
      } else {
        await page.waitForSelector('#itinerary:not(:empty)')
        const text = await page.locator('#itinerary').textContent()
        const mail = await page.locator('#inquiry [data-mail]').evaluate((a) => {
          a.addEventListener('click', (e) => e.preventDefault(), { once: true })
          const link = /** @type {HTMLAnchorElement} */ (a)
          link.click()
          return link.href
        })
        const parsed = new URL(mail)
        assert.equal(parsed.pathname, 'iris_borck@mac.com')
        assert.equal(parsed.searchParams.get('body')?.replaceAll('\r', ''), text)
        assert(text.includes(units[chosen].name))
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      assert.deepEqual(errors, [])
      await page.close()
      console.log(lang, chosen, direct ? 'direct UI with intercepted provider' : 'contact draft', 'passed')
    }
  writeFileSync(
    'docs/pruefung/' + (direct ? 'direct' : 'inquiry') + '-release.json',
    JSON.stringify(
      {
        system: 'local production build, requests intercepted, no provider write',
        pages: 80,
        indexable: 76,
        directUI: direct,
        apartments: Object.keys(units),
        paths: langs.length * Object.keys(units).length,
        realWrite: false,
        langs,
        checks: direct
          ? [
              'read-only guard',
              'reconfirmation',
              'edits hide unsent offers but preserve pending and confirmed booking references',
              'unknown outcome',
              'reload',
              'no guest details in browser storage',
            ]
          : ['quote and booking endpoints disabled', 'visible itinerary equals draft'],
      },
      null,
      2,
    ) + '\n',
  )
} finally {
  await browser?.close()
  child.kill()
}

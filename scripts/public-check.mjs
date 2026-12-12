import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const base = new URL(process.argv[2] || 'http://127.0.0.1:4336')
if (!['localhost', '127.0.0.1'].includes(base.hostname)) throw Error('Local server required')
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ locale: 'de-DE', viewport: { width: 390, height: 844 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(20000)
  await page.goto(base.href)
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'index,follow')
  const check = await page.evaluate(async () => {
    const headers = { 'content-type': 'application/json' }
    const codes = {}
    for (const action of ['quote', 'booking'])
      codes[action] = (await fetch('/api/' + action, { method: 'POST', headers, body: '{}' })).status
    const cal = await fetch('/api/calendar?apartment=saphir&month=2027-03')
    const json = await cal.json()
    return { ...codes, calendar: cal.status, source: json.source, day: json.days?.[14] }
  })
  console.log(check)
  assert.equal(check.booking, 403)
  assert.equal(check.quote, 403)
  assert.equal(check.calendar, 200)
  assert.equal(check.source, 'live')
  await page.locator('[name=arrival]').fill('2027-03-15')
  await page.locator('[name=departure]').fill('2027-03-20')
  await page.click('#group')
  await page.selectOption('[name=dogs]', '1')
  await page.click('#apply')
  await page.click('#search [type=submit]')
  await page.waitForSelector('[data-status=available] .btn')
  console.log(await page.locator('#report').innerText())
  const link = page.locator('[data-status=available] [data-price] .btn').first()
  const name = await page.locator('[data-status=available] h3').first().innerText()
  assert.equal(await link.innerText(), 'Unverbindlich anfragen')
  await link.click()
  assert.equal(await page.locator('#contact').count(), 0)
  const text = await page.locator('#itinerary').innerText()
  assert.ok(text.includes(name))
  assert.match(text, /15.03.2027.*20.03.2027/)
  assert.match(text, /1 × Hund/)
  console.log(text)
  await page.goto(new URL('/buchung/', base).href)
  assert.equal(await page.locator('#review').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Public mode verified. No mail or reservation submitted.')
} finally {
  await browser.close()
}

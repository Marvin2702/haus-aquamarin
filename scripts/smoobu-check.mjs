// Read-only audit of the published site. No external API key, account, form submission or raw traces.
// node --import tsx scripts/smoobu-check.mjs [YYYY-MM-DD]
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { units, limits } from '../src/lib/contract.ts'
import { VERSION, addDays, calculate, validDate, windowAt, matchesBreakdown } from '../src/server/pricing.ts'

const site = 'https://www.nordsee-buesum-fewo.de/'
const engine = 'https://booking.smoobu.com/9A40536'
const now = new Date()
const arrival = process.argv[2] || '2027-01-18'
if (!validDate(arrival) || arrival < windowAt(now).earliest || arrival > addDays(windowAt(now).today, 366)) {
  throw Error('Bitte ein künftiges Anreisedatum innerhalb eines Jahres als YYYY-MM-DD angeben.')
}
const dir = join('.work', 'smoobu-' + now.toISOString().replaceAll(':', '-'))
await mkdir(dir, { recursive: true })
const browser = await chromium.launch()
const device = {
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  timezoneId: 'Europe/Berlin',
  serviceWorkers: 'block',
}
const report = {
  at: now.toISOString(),
  policy: VERSION,
  site,
  browser: browser.version(),
  device,
  currency: 'EUR cents',
  arrival,
  guests: 2,
  cases: [],
  languages: {},
  transactionTested: false,
}
const keyFor = (label) =>
  Object.entries({
    dogs: /^pro Haustier/i,
    short: /^Kurzreisezuschlag/i,
    linen: /^Bettwäsche/i,
    towels: /^Handtücher/i,
    cot: /^Kinderreisebett/i,
    chair: /^Kinderhochstuhl/i,
  }).find(([, pattern]) => pattern.test(label))?.[0] || 'unknown'
const dateDE = (day) => day.slice(8) + '.' + day.slice(5, 7) + '.' + day.slice(2, 4)
const money = (n) => {
  const cents = Math.round(n * 100)
  if (typeof n !== 'number' || !Number.isSafeInteger(cents) || Math.abs(cents - n * 100) > 0.00001)
    throw Error()
  return cents
}
async function fresh(locale = 'de-DE') {
  const context = await browser.newContext({ ...device, locale })
  context.setDefaultTimeout(11000)
  // Never send a POST, even to analytics, card providers or embedded forms.
  await context.route('**/*', (route) => {
    const req = route.request()
    return ['GET', 'HEAD'].includes(req.method()) &&
      !/\/(reservations?|createBooking|book)(\/|$)/i.test(new URL(req.url()).pathname)
      ? route.continue()
      : route.abort()
  })
  return context
}
async function visit(page, slug = '') {
  const response = await page.goto(site + slug, { waitUntil: 'domcontentloaded', timeout: 20000 })
  if (response?.status() !== 200 || new URL(page.url()).origin !== new URL(site).origin) throw Error()
  const reject = page.getByRole('button', { name: /Ablehnen/ })
  if (await reject.isVisible()) await reject.click()
  await page.waitForLoadState('load', { timeout: 15000 })
  if (await reject.isVisible()) await reject.click()
  return page.frameLocator('iframe[src*="booking.smoobu.com"]')
}

// Observe only availability calls emitted by the visible public UI. Never replay their URL.
async function observe(page, action, id) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        r.request().method() === 'GET' &&
        r.url().split('?')[0] === engine + '/checkAvailability' &&
        (!id || new URL(r.url()).searchParams.get('apartmentId') === String(id)),
    ),
    action(),
  ])
  const { success, data } = await response.json()
  if (!success || !response.ok()) throw Error()
  return { data, query: new URL(response.url()).searchParams }
}
async function search(page, frame, departure) {
  await page.locator('iframe[src*="booking.smoobu.com"]').scrollIntoViewIfNeeded()
  const popup = frame.locator('.datepicker-days:visible')
  const calendar = async (method, action) => {
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().startsWith(engine + '/' + method + '/') && r.request().method() === 'GET',
      ),
      action(),
    ])
    if (!response.ok()) throw Error()
    await response.finished()
    await popup.waitFor()
  }
  await calendar('getArrivalDates', () => frame.locator('#dpArrival').tap())
  const first = Number(await popup.locator('td.day:not(.old):not(.new)').first().getAttribute('data-date'))
  const month = (n) => new Date(n).getUTCFullYear() * 12 + new Date(n).getUTCMonth()
  const diff = month(Date.parse(arrival)) - month(first)
  if (diff < 0 || diff > 12) throw Error()
  for (let i = 0; i < diff; i++) await calendar('getArrivalDates', () => popup.locator('th.next').click())
  const choose = (date) =>
    popup.locator('td.day:not(.disabled)[data-date="' + Date.parse(date) + '"]').click()
  await calendar('getDepartureDates', () => choose(arrival))
  if (departure.slice(0, 7) !== arrival.slice(0, 7))
    await calendar('getDepartureDates', () => popup.locator('th.next').click())
  await choose(departure)
  await frame.locator('#adults').selectOption({ label: '2' })
  const search = frame.locator('#check-availability-button')
  if ((await search.innerText()).trim() !== 'Suche') throw Error()
  return observe(page, () => search.press('Enter'))
}
const byNights = new Map()
async function house(departure, slug) {
  if (!byNights.has(departure)) {
    const params = new URLSearchParams({ arrival, departure, guests: '2' })
    const response = await fetch('https://api.nordsee-buesum-fewo.de/availability?' + params, {
      redirect: 'error',
      signal: AbortSignal.timeout(9000),
    })
    const { travel, apartments } = await response.json()
    if (!response.ok || travel.arrival !== arrival || travel.departure !== departure || travel.guests !== 2)
      throw Error()
    byNights.set(departure, apartments)
  }
  const offer = byNights.get(departure).find((x) => x.id === slug)
  if (offer?.status !== 'available') return null
  if (offer.currency !== 'EUR' || !Number.isSafeInteger(offer.baseCents)) throw Error()
  return offer.baseCents
}
async function audit(context, slug, nights) {
  const { id, name } = units[slug]
  const departure = addDays(arrival, nights)
  const row = { slug, id, nights, departure, step: 'house' }
  report.cases.push(row)
  const page = await context.newPage()
  try {
    row.houseBase = await house(departure, slug)
    row.step = 'search'
    const frame = await visit(page)
    const result = await search(page, frame, departure)
    const card = result.data.apartments.find((a) => Number(a.id) === id)
    if (!card && row.houseBase === null) {
      row.step = 'unavailable'
      return
    }
    row.engineSearch = money(card.amount)
    if (card.currency !== '€' || !card.name.includes(name)) throw Error()
    row.step = 'link'
    // Follow the provider's actual result link, never synthesise a booking link from query fields.
    const link = frame.locator('a[href*="apartmentId=' + id + '"]:visible')
    const url = new URL(await link.evaluate((n) => n.href))
    if (
      url.origin + url.pathname !== engine ||
      url.searchParams.get('apartmentId') !== String(id) ||
      url.username ||
      url.password
    )
      throw Error()
    const keys = ['apartmentId', 'arrivalDate', 'departureDate', 'adults', 'children', 'loadForCurrentDate']
    if (Array.from(url.searchParams.keys()).some((k) => !keys.includes(k))) throw Error()
    row.resultFields = [...url.searchParams.keys()]
    row.step = 'destination'
    const first = await observe(page, () => link.press('Enter'), id)
    const summary = frame.locator('.apartmentInfoBox:visible').first()
    const payment = frame.locator('#paymentMethod:visible')
    await payment.waitFor()
    const fields = await frame.locator('input[type="number"]:visible').evaluateAll((nodes) =>
      nodes.map((n) => ({
        label: n.parentElement.parentElement.parentElement.innerText,
        max: Number(n.max),
        min: Number(n.min),
        initial: Number(n.value),
      })),
    )
    row.extras = Object.fromEntries(fields.map(({ label, ...range }) => [keyFor(label), range]))
    row.transferred = {
      arrival: (await frame.locator('#dpArrival').inputValue()) === dateDE(arrival),
      departure: (await frame.locator('#dpDeparture').inputValue()) === dateDE(departure),
      adults: (await frame.locator('#adults').inputValue()) === '2',
      separateChildField: (await frame.locator('#children:visible').count()) > 0,
      maxGuests: Math.max(...(await frame.locator('#adults option').allTextContents()).map(Number)),
    }
    row.readings = []
    const quantities = Object.fromEntries(Object.keys(limits).map((key) => [key, 0]))
    async function read({ data, query }, label) {
      row.step = label
      const value = data.availabilityResponse.prices[id]
      if (value.currency !== '€' || !data.availabilityResponse.availableApartments.includes(id)) throw Error()
      const amount = money(value.price)
      const items = value.priceElements.map((item) => {
        if (item.currencyCode !== 'EUR') throw Error()
        return {
          key: item.type === 'basePrice' ? 'base' : item.type === 'addon' ? keyFor(item.name) : 'unknown',
          cents: money(item.amount),
        }
      })
      const amountText = (amount / 100).toFixed(2) + ' €'
      await summary.getByText(amountText, { exact: true }).last().waitFor()
      const screen = (await summary.innerText()).replace(/\s+/g, ' ')
      const screenAmount = screen.split('Betrag ').at(-1)?.trim()
      const selection =
        query.get('arrivalDate') === dateDE(arrival) &&
        query.get('departureDate') === dateDE(departure) &&
        query.get('guests') === '2' &&
        query.get('adults') === '2' &&
        query.get('children') === '0'
      const visible =
        screen.includes(name) &&
        screen.includes(dateDE(arrival)) &&
        screen.includes(dateDE(departure)) &&
        screen.includes('2 Personen') &&
        screenAmount === amountText
      const price = calculate({ ...quantities, arrival, departure, adults: 2 }, row.houseBase, now)
      const combined = price.tax ? [...items, { key: 'tax', cents: price.tax }] : items
      row.readings.push({
        label,
        items,
        amount,
        visible,
        selection,
        expectedStay: price.stay,
        difference: amount - price.stay,
        separateLocalTax: price.tax,
        matchesWithSeparateTax: matchesBreakdown(price, combined),
      })
      if (!visible || !selection) throw Error()
      if (['saphir', 'rubin'].includes(slug) && ['oneDog', 'twoDogs', 'shortAdded'].includes(label)) {
        await summary.screenshot({ path: join(dir, [slug, nights, label].join('-') + '.png') })
      }
    }
    async function plus(key, label) {
      const index = fields.findIndex((f) => keyFor(f.label) === key)
      if (index < 0) throw Error()
      const plus = frame.locator('.quantity:visible').nth(index).locator('input.plus')
      if ((await plus.inputValue()) !== '+') throw Error()
      if (key !== 'short') quantities[key]++
      await read(await observe(page, () => plus.click(), id), label)
    }
    await read(first, 'default')
    await plus('dogs', 'oneDog')
    row.payment = await payment.evaluate((select) => ({
      choices: [...select.options].filter((o) => !o.disabled && !o.hidden).map((o) => o.text),
      selected: select.selectedOptions[0].text,
    }))
    if (row.payment.choices.some((c) => !/^[\p{L} -]{1,34}$/u.test(c))) throw Error()
    row.buttonNowBook = await frame
      .locator('#bookingButton:visible')
      .inputValue()
      .then((v) => v.trim() === 'Verfügbar - Jetzt buchen!')
    if (nights < 5 && row.extras.short) await plus('short', 'shortAdded')
    if (nights === 5) await plus('dogs', 'twoDogs')
    if (slug === 'saphir' && nights === 5) {
      for (const key of ['linen', 'towels', 'cot', 'chair']) await plus(key, key)
      await payment.locator('xpath=../..').screenshot({ path: join(dir, 'rechnung.png') })
    }
    row.step = 'complete'
  } catch {
    // Third-party errors may include session parameters. Never print the error body.
    row.incomplete = true
  } finally {
    await page.close()
    console.log(
      slug,
      nights,
      row.step,
      row.readings?.map((r) => r.difference),
    )
  }
}
async function languages(locale) {
  const context = await fresh(locale)
  try {
    const page = await context.newPage()
    const frame = await visit(page, 'saphir')
    const pay = frame.locator('#paymentMethod:visible')
    await pay.waitFor()
    const labels = await frame
      .locator('input[type="number"]:visible')
      .evaluateAll((nodes) => nodes.map((n) => n.parentElement.parentElement.parentElement.innerText))
    const button = (await frame.locator('#check-availability-button').innerText()).trim()
    report.languages[locale] = {
      search: /^[\p{L} ]{1,32}$/u.test(button) ? button : null,
      germanShortStay: labels.some((t) => t.includes('Kurzreisezuschlag')),
    }
  } catch {
    report.languages[locale] = { incomplete: true }
  } finally {
    await context.close()
  }
}
try {
  const context = await fresh()
  const plan = [
    ['saphir', 5],
    ['rubin', 3],
    ...Object.keys(units)
      .slice(1)
      .map((s) => [s, 5]),
    ['tuerkis', 3],
    ['rubin', 4],
  ]
  for (const [slug, nights] of plan) await audit(context, slug, nights)
  await context.close()
  for (const locale of ['de-DE', 'en-GB', 'nl-NL', 'da-DK']) await languages(locale)
} finally {
  await browser.close()
  await writeFile(join(dir, 'result.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(dir)
}
if (report.cases.some((r) => r.incomplete) || Object.values(report.languages).some((r) => r.incomplete))
  process.exitCode = 2
else if (
  report.cases.some(
    (r) =>
      r.step !== 'complete' ||
      !r.transferred.arrival ||
      !r.transferred.departure ||
      !r.transferred.adults ||
      r.transferred.maxGuests !== units[r.slug].capacity ||
      r.engineSearch !== r.houseBase ||
      r.readings.some((x) => x.difference !== 0 || !x.matchesWithSeparateTax),
  )
)
  process.exitCode = 1

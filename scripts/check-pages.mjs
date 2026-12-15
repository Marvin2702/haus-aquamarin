import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve, sep } from 'node:path'

// The public run reads the exact project paths once, without cookies, redirects or API calls.
// Local checks intercept the same URLs and use only files from the static export.
const remote = process.argv.includes('--public')
const base = 'https://marvin2702.github.io/haus-aquamarin/'
const root = resolve('.work/pages/client')
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date())
const offset = (days) => new Date(Date.parse(today) + days * 86400000).toISOString().slice(0, 10)
const trip = { arrival: offset(30), departure: offset(35), adults: 2, dogs: 1, linen: 2 }
const units = {
  saphir: 'Saphir',
  rubin: 'Rubin',
  opal: 'Opal',
  tuerkis: 'Türkis',
  topas: 'Topas',
  bernstein: 'Bernstein',
  smaragd: 'Smaragd',
}
const languages = {
  de: [320, 'Erwachsene', 'Hund', 'Bettwäsche', 'Verfügbarkeit prüfen', 'Wohnungen vergleichen'],
  en: [390, 'Adults', 'Dog', 'Bed linen', 'Check availability', 'Compare apartments'],
  nl: [430, 'Volwassenen', 'Hond', 'Beddengoed', 'Beschikbaarheid controleren', 'Vergelijk appartementen'],
  da: [390, 'Voksne', 'Hund', 'Sengelinned', 'Tjek ledighed', 'Sammenlign lejligheder'],
}
const cache = new Map()
async function publicFile(address) {
  const response = await fetch(address, {
    method: 'GET',
    credentials: 'omit',
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
  })
  assert.equal(response.status, 200, address)
  const headers = {}
  for (const key of [
    'content-type',
    'content-security-policy',
    'x-content-type-options',
    'referrer-policy',
  ]) {
    const value = response.headers.get(key)
    if (value) headers[key] = value
  }
  return { status: 200, headers, body: Buffer.from(await response.arrayBuffer()) }
}
async function intercept(route, errors) {
  const req = route.request()
  const address = req.url()
  try {
    assert(
      req.method() === 'GET' &&
        address.startsWith(base) &&
        !address.includes('/api/') &&
        !new URL(address).search,
      'Blocked ' + req.method() + ' ' + address,
    )
    if (remote) {
      if (!cache.has(address)) cache.set(address, publicFile(address))
      return await route.fulfill(await cache.get(address))
    }
    const path = resolve(root, address.slice(base.length) + (address.endsWith('/') ? 'index.html' : ''))
    assert(path.startsWith(root + sep))
    return await route.fulfill({ path })
  } catch (error) {
    errors.push(String(error))
    await route.abort()
  }
}
async function checkPage(page, lang) {
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex,nofollow')
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')
  for (const rule of ["connect-src 'none'", "form-action 'none'", "frame-src 'none'"])
    assert(csp?.includes(rule), rule)
  assert.equal(
    await page
      .locator(
        '#demo-stay,#statistics,#contact,#review,#direct,[data-status=available],[data-price] .sum:not([data-estimate]),[data-price] a[href^="https:"]',
      )
      .count(),
    0,
  )
  assert.doesNotMatch(
    await page.locator('body').innerText(),
    /Beispiel(?:preise|daten| testen|kalender)|Try an example|sample (?:prices|data|calendar)|voorbeeld(?:prijzen|gegevens| proberen)|probeer een voorbeeld|prøv et eksempel|eksempel(?:data|priser)|DEMO-|Testbuchung|simulat(?:ion|ed)/i,
  )
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow')
}
async function photo(image) {
  await image.scrollIntoViewIfNeeded()
  return image.evaluate(async (el) => {
    if (!(el instanceof HTMLImageElement)) throw Error('Missing photo')
    await el.decode()
    if (!el.alt.trim() || !el.naturalWidth) throw Error('Missing photo or alternative text')
    return el.currentSrc
  })
}
async function checkTravel(page) {
  const selection = await page.evaluate(() => JSON.parse(sessionStorage.getItem('aq:share:trip') || 'null'))
  for (const [field, value] of Object.entries(trip)) assert.equal(selection?.[field], value, field)
}
async function checkMail(page, lang, name, dates) {
  await page.locator('#itinerary:not(:empty)').waitFor()
  const text = await page.locator('#itinerary').textContent()
  const [, adult, dog, linen] = languages[lang]
  for (const value of [name, dates, '2 × ' + adult, '1 × ' + dog, '2 × ' + linen])
    assert(text?.includes(value), 'Missing in itinerary: ' + value)
  const subject = (await page.locator('#inquiry h2').innerText()).trim() + ' · ' + name
  const links = page.locator('.contact a[href^="mailto:"]')
  assert((await links.count()) >= 2)
  for (const link of await links.all()) {
    // Allow the site's handler to prepare the draft, while cancelling the link's default action.
    const href = await link.evaluate((el) => {
      el.addEventListener('click', (e) => e.preventDefault(), { once: true, capture: true })
      const event = new MouseEvent('click', { bubbles: true, cancelable: true })
      el.dispatchEvent(event)
      if (!event.defaultPrevented) throw Error('Unexpected navigation')
      return el.getAttribute('href')
    })
    const draft = new URL(href)
    assert.equal(draft.protocol, 'mailto:')
    assert.equal(draft.pathname, 'iris_borck@mac.com')
    assert.deepEqual([...draft.searchParams.keys()].sort(), ['body', 'subject'])
    assert.equal(draft.searchParams.get('subject'), subject)
    assert.equal(draft.searchParams.get('body')?.replaceAll('\r', ''), text)
  }
}
async function run(browser, lang, width) {
  const errors = []
  const touch = width < 1000
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    hasTouch: touch,
    isMobile: touch,
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    timezoneId: 'Europe/Berlin',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await context.route('**/*', (route) => intercept(route, errors))
  const start = base + (lang === 'de' ? '' : lang + '/')
  const press = async (locator) => (touch ? locator.tap() : locator.click())
  const tile = (slug) => page.locator('.apartment-tile[data-slug="' + slug + '"]')
  const search = page.locator('#search [type=submit]')
  const [, , , , searchLabel, compareLabel] = languages[lang]
  const layouts = {
    grid: page.locator('#wohnungen [data-layout=grid]'),
    compare: page.locator('#wohnungen [data-layout=compare]'),
  }
  const checkLayout = async (target) => {
    await page.locator('#wohnungen [data-layout=' + target + '][aria-pressed=true]').waitFor()
    assert.equal(
      await layouts[target === 'compare' ? 'grid' : 'compare'].getAttribute('aria-pressed'),
      'false',
    )
    assert.equal(await page.locator('#wohnungen .apartment-tile[data-slug]').count(), 7)
    assert.equal(await page.locator('#wohnungen .apartment-tile:visible').count(), 7)
  }
  const switchLayout = async (target) => {
    await press(layouts[target])
    await page.waitForURL(start + (target === 'compare' ? '#vergleich' : '#wohnungen'))
    await checkLayout(target)
  }
  const compare = async (withDates) => {
    const rates = new Map()
    const amount = withDates ? '[data-summary] strong' : '[data-start-rate] strong'
    for (const slug of Object.keys(units)) {
      const rate = tile(slug).locator(amount)
      if (await rate.count()) rates.set(slug, (await rate.innerText()).trim())
    }
    await switchLayout('compare')
    assert.equal((await search.innerText()).trim(), searchLabel)
    if (withDates) {
      await page.locator('#report:not(:empty)').waitFor()
      await checkTravel(page)
      for (const [key, value] of Object.entries(trip))
        assert.equal(await page.inputValue('[name=' + key + ']'), String(value))
    }
    await checkPage(page, lang)
    for (const [slug, name] of Object.entries(units)) {
      const card = tile(slug)
      const title = card.locator('.tile-title h3 a')
      assert.equal((await title.innerText()).trim(), name)
      assert.equal(new URL(await title.getAttribute('href'), start).href, start + 'wohnungen/' + slug + '/')
      if (rates.has(slug)) {
        const price = card.locator(amount)
        assert(await price.isVisible(), 'Missing price for ' + slug)
        assert.equal((await price.innerText()).trim(), rates.get(slug), slug)
      } else {
        assert((await card.locator('[data-price]').innerText()).trim(), 'Missing request status for ' + slug)
      }
    }
  }
  const contact = start + 'kontakt/'
  const dates = await page.evaluate(
    ({ lang, trip }) => {
      const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, {
        dateStyle: 'medium',
        timeZone: 'UTC',
      })
      return [trip.arrival, trip.departure].map((day) => fmt.format(new Date(day + 'T00:00:00Z'))).join(' – ')
    },
    { lang, trip },
  )
  try {
    assert.equal((await page.goto(start))?.status(), 200)
    await checkPage(page, lang)
    await page.locator('header ~ main > .booking-strip:first-child #search').waitFor()
    assert(
      await page.evaluate(() => {
        const form = document.querySelector('#search')
        const hero = document.querySelector('.hero')
        const header = document.querySelector('header')
        const strip = document.querySelector('.booking-strip')
        const contentGap = Math.min(24, Math.max(16, window.innerWidth * 0.02))
        return (
          !!form &&
          !!hero &&
          !!header &&
          !!strip &&
          Math.abs(strip.getBoundingClientRect().top - header.getBoundingClientRect().bottom - contentGap) <=
            1 &&
          !!(form.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING) &&
          form.getBoundingClientRect().bottom <= hero.getBoundingClientRect().top + 1
        )
      }),
      'Search must use the shared navigation gap and appear before the hero',
    )
    assert.equal(await page.locator('.apartment-tile').count(), 7)
    assert.equal(await page.locator('[data-start-rate] strong').count(), 7)
    assert.equal(await page.locator('[data-book-start] a.btn').count(), 7)
    await press(page.locator('#heroNext'))
    assert.equal(await photo(page.locator('#panorama')), base + 'haus.webp')
    for (const slug of Object.keys(units)) {
      const card = tile(slug)
      assert.equal(
        new URL(await card.locator('a.photo').getAttribute('href'), start).href,
        start + 'wohnungen/' + slug + '/',
      )
      const image = card.locator('a.photo img')
      const original = await photo(image)
      await press(card.locator('.tile-next'))
      assert.notEqual(await photo(image), original)
      await press(card.locator('.tile-prev'))
      assert.equal(await photo(image), original)
    }
    assert.equal((await search.innerText()).trim(), searchLabel)
    await press(search)
    await page.locator('#date-picker[open]').waitFor()
    await checkLayout('grid')
    await press(page.locator('#date-picker [data-dismiss]'))
    await compare(false)
    await switchLayout('grid')
    if (lang === 'de' && width === 320) {
      // Check the whole journey, including an unpriced or too-short stay.
      await page.fill('#search [name=arrival]', trip.arrival)
      await page.fill('#search [name=departure]', offset(31))
      await press(search)
      await page.locator('#report strong').waitFor()
      assert.equal(await page.locator('[data-start-rate]:visible').count(), 0)
      assert.equal(await page.locator('[data-home-count]').innerText(), '')
      const fitting = await page.locator('.apartment-tile:not([data-mismatch])').count()
      if (!fitting) {
        assert.match(await page.locator('#report').innerText(), /Keine passende Wohnung/)
        const extension = page.locator('.stay-extension button')
        if (await extension.count()) {
          await press(extension.last())
          assert((await page.inputValue('#search [name=departure]')) > offset(31))
          assert(await page.locator('.apartment-tile:not([data-mismatch]) .sum').count())
        }
      } else {
        assert((await page.locator('#report strong').innerText()).startsWith(fitting + ' von 7'))
      }
    }
    await page.locator('[name=arrival]').fill(trip.arrival)
    await page.locator('[name=departure]').fill(trip.departure)
    await press(page.locator('#group'))
    await page.selectOption('[name=dogs]', '1')
    await press(
      page
        .locator('#party details')
        .filter({ has: page.locator('[name=linen]') })
        .locator('summary'),
    )
    await page.selectOption('[name=linen]', '2')
    await press(page.locator('#apply'))
    await press(search)
    await page.locator('#report:not(:empty)').waitFor()
    await checkLayout('grid')
    assert(await page.locator('#report').evaluate((e) => e.getBoundingClientRect().top < innerHeight))
    await checkPage(page, lang)
    await checkTravel(page)
    assert.equal(await page.locator('.apartment-tile [data-price] a.btn').count(), 7)
    await compare(true)
    await press(tile('rubin').locator('.tile-title h3 a'))
    await page.waitForURL(start + 'wohnungen/rubin/')
    await page.locator('[data-price] a.btn').waitFor()
    await checkTravel(page)
    await page.goBack()
    await page.waitForURL(start + '#vergleich')
    await checkLayout('compare')
    await checkTravel(page)
    await switchLayout('grid')
    // Verify a photo entry and the detail gallery without following any outbound booking link.
    await press(tile('saphir').locator('a.photo'))
    await page.waitForURL(start + 'wohnungen/saphir/')
    await page.locator('[data-price] a.btn').waitFor()
    assert.equal((await search.innerText()).trim(), searchLabel)
    await checkPage(page, lang)
    for (const [key, value] of Object.entries(trip))
      assert.equal(await page.inputValue('[name=' + key + ']'), String(value))
    await press(page.locator('[data-picture="0"]').first())
    const first = await photo(page.locator('#viewer'))
    await press(page.locator('#next'))
    assert.notEqual(await photo(page.locator('#viewer')), first)
    await press(page.locator('#gallery [data-dismiss]'))
    await press(page.locator('footer a[href$="/reisefuehrer/"]'))
    await page.waitForURL(start + 'reisefuehrer/')
    await page.locator('[data-pin]').first().waitFor()
    await checkPage(page, lang)
    await press(page.locator('[data-filter=hund]'))
    await press(page.locator('[data-active] [data-save=hundestrand]'))
    await press(page.locator('#view-trip'))
    await page.reload()
    await page.locator('[data-saved] [data-place=hundestrand]').waitFor()
    assert.equal(await page.locator('[data-dates]').innerText(), dates)
    await checkTravel(page)
    await press(page.locator('[data-summary] a.btn'))
    await page.waitForURL(start + 'wohnungen/')
    for (const [slug, name] of Object.entries(units)) {
      const link = tile(slug).locator('[data-price] a.btn')
      await link.waitFor()
      assert.equal(new URL(await link.getAttribute('href'), start).href, contact)
      await press(link)
      await page.waitForURL(contact)
      await checkPage(page, lang)
      await checkTravel(page)
      await checkMail(page, lang, name, dates)
      if (slug === 'smaragd') {
        await press(page.locator('[data-inquiry-edit] button'))
        await press(page.locator('#extras-dialog [data-extra-clear]'))
        await Promise.all([page.waitForEvent('load'), press(page.locator('[data-extras-apply]'))])
        await page.locator('#itinerary:not(:empty)').waitFor()
        assert(!(await page.locator('#itinerary').textContent()).includes(languages[lang][3]))
      }
      await page.goBack()
      await page.waitForURL(start + 'wohnungen/')
      if (slug === 'smaragd') {
        await press(page.locator('#group'))
        assert.equal(await page.inputValue('[name=linen]'), '0')
        assert.equal(await page.inputValue('[name=dogs]'), '1')
        await press(page.locator('#apply'))
        await tile(slug).locator('[data-price] a.btn').waitFor()
        assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('aq:share:trip')).linen), 0)
      }
    }
    // Existing direct links remain valid in every language.
    assert.equal((await page.goto(start + 'vergleich/'))?.status(), 200)
    await checkLayout('compare')
    assert.equal((await page.locator('h1').innerText()).trim(), compareLabel)
    assert.equal(await page.locator('#links a[href$="/vergleich/"]').count(), 0)
    assert.equal(await page.locator('#links a[href$="/wohnungen/"]').getAttribute('aria-current'), 'page')
    await checkPage(page, lang)
    await press(page.locator('[data-choose-homes]'))
    await page.locator('#compare-picker[open]').waitFor()
    await press(page.locator('[data-pick-clear]'))
    await press(page.locator('[data-pick-home=saphir]'))
    assert(await page.locator('[data-pick-apply]').isDisabled())
    await press(page.locator('[data-pick-home=rubin]'))
    await press(page.locator('[data-pick-apply]'))
    assert.equal(await page.locator('#wohnungen .apartment-tile:visible').count(), 2)
    await press(page.locator('[data-differences]'))
    assert.equal(await page.locator('[data-compare-fact=area]:visible').count(), 0)
    assert.equal(await page.locator('[data-compare-fact=highlight]:visible').count(), 2)
    await press(layouts.grid)
    await checkLayout('grid')
    assert.deepEqual(errors, [])
    console.log(
      remote ? 'Public' : 'Local',
      start,
      width,
      'OK · 7 apartments, comparison, guide and enquiry drafts',
    )
  } catch (error) {
    console.error(page.url(), width, errors)
    throw error
  } finally {
    await context.close()
  }
}
const browser = await chromium.launch()
try {
  for (const [lang, [mobile]] of Object.entries(languages)) {
    for (const width of [mobile, 1440]) await run(browser, lang, width)
  }
  await run(browser, 'de', 768)
} finally {
  await browser.close()
}

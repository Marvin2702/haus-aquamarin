// Black-box walkthrough of the local test preview on 12 December 2026.
// From the project root: node scripts/gasttest.mjs [390|320]
// No checkout submission, no external traffic, no real guest details.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('.work', { recursive: true })
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const origin = process.env.AQ_TEST_ORIGIN || 'http://127.0.0.1:4322'
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error('Local test server required')
const browser = await chromium.launch({ headless: true })

async function walk(width) {
  const height = width === 390 ? 844 : 568
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
    serviceWorkers: 'block',
  })
  // Local preview needs the quote request. All off-site requests stay blocked.
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  )
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  const box = (name) => page.locator('#search input[type=date][aria-label="' + name + '"]')
  const btn = (name) => page.getByRole('button', { name })
  const link = (name) => page.getByRole('link', { name, exact: true })
  const heading = (name) => page.getByRole('heading', { name, exact: true })
  const card = (name) => page.getByRole('article').filter({ has: heading(name) })
  const status = page.locator('#report')
  const main = page.getByRole('main')
  const testDog = page.getByRole('combobox', { name: 'Hunde', exact: true })
  const key = (k) => page.keyboard.press(k)
  const settle = async () => {
    await page.waitForTimeout(460)
    await page.evaluate(() => document.fonts.ready)
  }
  const center = async (loc) =>
    loc.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const shot = async (label) => {
    await settle()
    const size = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
    assert.deepEqual(size, [width, width], label + ' overflow')
    await page.screenshot({
      path: fileURLToPath(new URL('../.work/gasttest-' + width + '-' + label + '.png', import.meta.url)),
    })
  }
  const tabTo = async (loc) => {
    for (let i = 0; i < 35; i++) {
      if (await loc.evaluate((e) => e === document.activeElement)) return
      await key('Tab')
    }
    throw Error('Cannot tab to ' + loc)
  }
  const text = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ')
  const readDates = async () => [await box('Anreise').inputValue(), await box('Abreise').inputValue()]
  const dates1 = ['2026-12-14', '2026-12-17']
  const dates2 = ['2026-12-29', '2027-01-01']
  const setDates = async (dates) => {
    await box('Anreise').fill(dates[0])
    await box('Abreise').fill(dates[1])
    assert.deepEqual(await readDates(), dates)
  }
  const openDialog = async () => {
    await tabTo(btn(/Gäste & Hunde/))
    await key('Enter')
    await page.getByRole('dialog', { name: 'Reisegruppe' }).waitFor()
    await tabTo(testDog)
    assert.equal(await testDog.inputValue(), '0')
    await key('ArrowDown')
    assert.equal(await testDog.inputValue(), '1')
  }
  const toOverview = async (loc) => {
    // Deliberately target only the navigation link, never the final action.
    const next = loc.getByRole('link', { name: 'Jetzt buchen', exact: true })
    if (width === 320) {
      await tabTo(next)
      await key('Enter')
    } else await next.tap()
    await heading('Deine Reise').waitFor()
    await settle()
    console.log(width, await text(main))
    assert.match(await text(main), /1 (?:× )?Hund/)
    await shot('reise')
    await center(heading('Stornierung'))
    await shot('storno')
    await tabTo(page.getByRole('checkbox', { name: /Bedingungen und Kosten/ }))
    await shot('stop')
    assert.equal(await page.getByRole('checkbox', { name: /Bedingungen und Kosten/ }).isChecked(), false)
    assert.equal(await btn('Buchung simulieren').isVisible(), true)
  }
  try {
    await page.goto(origin)
    await shot('start')
    // Bundled Windows Chromium here draws the native editor as mm/dd/yyyy.
    // Set HA_DATE_ORDER=DMY on platforms drawing it as dd.mm.yyyy.
    const dmy = process.env.HA_DATE_ORDER === 'DMY'
    await tabTo(box('Anreise'))
    await page.keyboard.type(dmy ? '14' : '12')
    await shot('teildatum')
    await page.keyboard.type(dmy ? '122026' : '142026')
    await tabTo(box('Abreise'))
    await page.keyboard.type(dmy ? '17122026' : '12172026')
    await shot('abreise')
    assert.deepEqual(await readDates(), dates1)
    await openDialog()
    await shot('hund')
    await key('Escape')
    await settle()
    assert.equal(await btn(/Gäste & Hunde/).evaluate((e) => e === document.activeElement), true)
    await openDialog()
    await tabTo(btn('Übernehmen'))
    await shot('uebernehmen')
    await key('Enter')
    await tabTo(btn('Verfügbarkeit prüfen'))
    await key('Enter')
    await page.getByText('4 / 7 · Verfügbar', { exact: true }).waitFor()
    await shot('treffer')
    assert.match(await text(status), /2 Gäste · 1 Hund/)
    const rubin = card('Rubin')
    await tabTo(rubin.getByText('Preisdetails', { exact: true }))
    await key('Enter')
    await shot('preis')
    assert.match(await text(rubin), /429,40 €.*366,30 €/s)
    if (width === 390) {
      await rubin.getByRole('link', { name: 'Rubin', exact: true }).last().tap()
      await heading('Rubin').waitFor()
      await link('Verfügbarkeit prüfen ↓').tap()
      await shot('rubin')
      assert.match(await text(status), /2 Gäste · 1 Hund/)
      assert.match(await text(main), /429,40 €/)
      await toOverview(main)
    } else await toOverview(rubin)
    assert.match(
      await text(main),
      /14\.12\.2026.*17\.12\.2026.*429,40 €.*276,00 €.*85,00 €.*46,00 €.*407,00 €.*22,40 €.*366,30 €/s,
    )
    await link('← Reise ändern').tap()
    await heading('Alle 7 Wohnungen').waitFor()
    await settle()
    assert.deepEqual(await readDates(), dates1)
    await setDates(dates2)
    await btn('Verfügbarkeit prüfen').tap()
    await btn('Daten übernehmen').waitFor()
    await shot('silvester')
    assert.match(await text(status), /29.12.2026.*01.01.2027.*2 Gäste · 1 Hund/s)
    assert.match(await text(main), /Türkis · 27.12.2026.*30.12.2026.*523,00 €/s)
    await btn('Daten übernehmen').tap()
    await page.getByText('1 / 7 · Verfügbar', { exact: true }).waitFor()
    await shot('alternative')
    assert.match(await text(status), /27.12.2026.*30.12.2026.*2 Gäste · 1 Hund/s)
    await card('Türkis').getByRole('link', { name: 'Jetzt buchen', exact: true }).tap()
    await heading('Deine Reise').waitFor()
    await shot('tuerkis')
    console.log(width, await text(main))
    assert.match(await text(main), /Türkis.*27.12.2026.*30.12.2026.*1 (?:× )?Hund.*523,00 €.*441,90 €/s)
    await link('← Reise ändern').tap()
    await settle()
    await setDates(dates1)
    await btn('Verfügbarkeit prüfen').tap()
    await page.getByText('4 / 7 · Verfügbar', { exact: true }).waitFor()
    await card('Bernstein').getByRole('link', { name: 'Bernstein', exact: true }).last().tap()
    await heading('Bernstein').waitFor()
    await link('Verfügbarkeit prüfen ↓').tap()
    await btn('Daten übernehmen').waitFor()
    await center(status)
    await shot('bernstein-status')
    console.log(width, await text(status))
    assert.match(await text(status), /Bernstein.*Mindestaufenthalt.*5 Nächte/)
    await status.getByRole('link', { name: 'Wohnungen vergleichen' }).tap()
    await page.waitForURL(origin + '/vergleich/')
    await heading('Wohnungen vergleichen').waitFor()
    await page.getByText('4 / 7 · Verfügbar', { exact: true }).waitFor()
    assert.equal(await page.locator('[data-layout=compare]').getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('#wohnungen .apartment-tile[data-slug]').count(), 7)
    assert.match(await text(page.locator('[data-slug=rubin] [data-summary] strong')), /429,40 €/)
    await shot('zurueck')
    assert.deepEqual(await readDates(), dates1)
    assert.match(await text(status), /2 Gäste · 1 Hund/)
    console.log(width, 'passed')
  } finally {
    await context.close()
  }
}

try {
  await Promise.all((process.argv[2] ? [Number(process.argv[2])] : [390, 320]).map(walk))
} finally {
  await browser.close()
}

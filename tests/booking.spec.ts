import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { units } from '../src/lib/contract'

async function travel(page: Page, arrival = '2026-12-14', departure = '2026-12-17', dog = true) {
  await page.locator('[name=arrival]').fill(arrival)
  await page.locator('[name=departure]').fill(departure)
  if (dog) {
    await page.click('#group')
    await page.selectOption('[name=dogs]', '1')
    await page.click('#apply')
  }
  await page.click('#search [type=submit]')
}
const card = (slug: string) => '[data-slug="' + slug + '"]'
const go = (slug: string) => card(slug) + ' [data-price] .btn'
const total = (slug: string) => card(slug) + ' .sum strong'
async function axe(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(result.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])).toEqual([])
}
for (const slug of Object.keys(units) as (keyof typeof units)[])
  for (const photo of [false, true]) {
    test(slug + ' via ' + (photo ? 'photo' : 'result'), async ({ page }) => {
      await page.goto('/')
      const special = slug === 'saphir' || slug === 'rubin'
      const departure = special ? '2026-12-17' : '2026-12-19'
      await travel(page, '2026-12-14', departure)
      const label = await page.locator(total(slug)).innerText()
      expect(await page.locator('[data-slug]').count()).toBe(7)
      if (photo) {
        await page.click(card(slug) + ' .photo')
        await expect(page.locator('h1')).toHaveText(units[slug].name)
        await expect(page.locator('[name=arrival]')).toHaveValue('2026-12-14')
        await expect(page.locator('[name=departure]')).toHaveValue(departure)
        await expect(page.locator('[name=dogs]')).toHaveValue('1')
        await expect(page.locator(total(slug))).toHaveText(label)
      }
      await page.click(go(slug))
      const review = page.locator('#review')
      await expect(review.locator('h2')).toHaveText(units[slug].name)
      await expect(review.locator('.sum strong')).toHaveText(label)
      for (const s of [
        '14.12.2026',
        special ? '17.12.2026' : '19.12.2026',
        '2 × Erwachsene',
        '1 × Hund',
        '46,00',
        'Stornierung',
        'Bei Buchung fällig',
      ])
        await expect(review).toContainText(s)
      if (special)
        for (const s of slug === 'saphir'
          ? ['483,40', '330,00', '85,00', '461,00', '22,40', '414,90']
          : ['429,40', '276,00', '85,00', '407,00', '22,40', '366,30'])
          await expect(review).toContainText(s)
      await expect(review.locator('[type=submit]')).toBeVisible()
    })
  }
test('no result, active alternative, Türkis, quote', async ({ page }) => {
  await page.goto('/wohnungen/')
  await travel(page, '2026-12-29', '2027-01-01')
  await expect(page.locator('#report')).toContainText('Keine Wohnung')
  const alt = page.locator('#alternatives')
  await expect(alt).toContainText('Türkis')
  await expect(alt).toContainText('2 Tage früher · Abreise vor Silvester')
  await expect(alt).toContainText('523,00')
  await expect(page.locator('[name=arrival]')).toHaveValue('2026-12-29')
  await alt.locator('button').click()
  await expect(page.locator('[name=arrival]')).toHaveValue('2026-12-27')
  await expect(page.locator('.cards article').first()).toHaveAttribute('data-slug', 'tuerkis')
  await page.click(go('tuerkis'))
  await expect(page.locator('#review')).toContainText('27.12.2026 – 30.12.2026')
  await expect(page.locator('#review')).toContainText('523,00')
})
test('minimum only when proven, no tax guess, later payment', async ({ page }) => {
  await page.goto('/')
  await travel(page, '2027-03-15', '2027-03-18', false)
  await expect(page.locator('.cards .notice').filter({ hasText: 'Mindestaufenthalt' })).toHaveCount(7)
  await expect(page.locator('[data-slug=tuerkis] .notice')).toContainText('4 Nächte')
  await expect(page.locator('#alternatives')).toContainText('600,00')
  await page.click('#alternatives button')
  await expect(page.locator('[data-status=available]')).toHaveCount(7)
  await page.click(go('saphir'))
  await expect(page.locator('#review')).toContainText('Tarif noch offen')
  await expect(page.locator('#review')).toContainText('50,00')
  await expect(page.locator('#review')).toContainText('13.02.2027')
  await expect(page.locator('#review .total')).toHaveCount(0)
})
test('a fifth night reduces the total cost for Smaragd', async ({ page }) => {
  await page.goto('/')
  await travel(page, '2026-12-14', '2026-12-18')
  await expect(page.locator(total('smaragd'))).toContainText('379,00')
  await page.click(card('smaragd') + ' [data-fifth] button')
  await expect(page.locator('.suggest')).toContainText('354,60')
  await expect(page.locator('.suggest')).toContainText('24,40')
  await expect(page.locator('[name=departure]')).toHaveValue('2026-12-18')
  await page.click('.suggest button')
  await expect(page.locator(total('smaragd'))).toContainText('354,60')
})
test('back, guide, language switch, extras, reload', async ({ page }) => {
  await page.goto('/')
  await travel(page)
  await page.click(card('saphir') + ' .photo')
  await page.click('#options')
  await page.selectOption('[name=linen]', '2')
  await page.click('#apply')
  await expect(page.locator(total('saphir'))).toContainText('507,40')
  await page.click('footer a[href="/reisefuehrer/"]')
  await page.goBack()
  await expect(page.locator(total('saphir'))).toContainText('507,40')
  for (const lang of ['en', 'nl', 'da', 'de']) {
    await page.click('.lang summary')
    await page.click('.lang a[lang=' + lang + ']')
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('[name=linen]')).toHaveValue('2')
    await expect(page.locator('[name=dogs]')).toHaveValue('1')
  }
  await page.click(go('saphir'))
  await expect(page.locator('#review .sum')).toContainText('507,40')
  await page.reload()
  await expect(page.locator('#review .sum')).toContainText('507,40')
  await expect(page).toHaveURL(/\/buchung\/$/)
})
test('last request wins, offline clears prices, retry works', async ({ page, context }) => {
  await page.goto('/')
  let unblock!: () => void
  const gate = new Promise<void>((r) => {
    unblock = r
  })
  await page.route('**/api/search', async (route) => {
    if (route.request().postDataJSON().trip.departure === '2026-12-17') await gate
    await route.continue().catch(() => {})
  })
  await travel(page)
  await expect(page.locator('#report')).toContainText('prüfen')
  await travel(page, '2026-12-14', '2026-12-19', false)
  await expect(page.locator(total('saphir'))).toContainText('629,60')
  unblock()
  await expect(page.locator('[data-status=available]')).toHaveCount(7)
  await page.unrouteAll({ behavior: 'wait' })
  await context.setOffline(true)
  await page.click('#search [type=submit]')
  await expect(page.locator('#report')).toContainText('Keine Verbindung')
  await expect(page.locator('.sum')).toHaveCount(0)
  await context.setOffline(false)
  await page.click('#report button')
  await expect(page.locator(total('saphir'))).toContainText('629,60')
})
test('expired offer and unavailable recheck', async ({ page }) => {
  await page.goto('/')
  await travel(page)
  await page.click(go('rubin'))
  await page.waitForSelector('#review input')
  const id = await page.evaluate(() => JSON.parse(sessionStorage.getItem('aq:offer')!).id)
  await page.route('**/api/booking', (r) => r.fulfill({ json: { id, status: 'expired', payment: 'unpaid' } }))
  await page.check('#review input')
  await page.click('#review [type=submit]')
  await expect(page.locator('#review')).toContainText('abgelaufen')
  await page.reload()
  await expect(page.locator('#review')).toContainText('abgelaufen')
  await expect(page.locator('#review input')).toHaveCount(0)
  await page.route('**/api/quote', (r) => r.fulfill({ status: 409, json: { error: 'unavailable' } }))
  await page.click('#review .notice button')
  await expect(page.locator('#review')).toContainText('nicht mehr verfügbar')
})
test('a change requires new consent, a mismatched reply cannot confirm', async ({ page }) => {
  await page.goto('/')
  await travel(page)
  await page.click(go('rubin'))
  await page.waitForSelector('#review input')
  const quote = await page.evaluate(() => JSON.parse(sessionStorage.getItem('aq:offer')!))
  const changed = structuredClone(quote)
  changed.id = 'replacement'
  changed.price.total += 1000
  changed.price.stay += 1000
  changed.price.base += 1000
  changed.price.balance += 1000
  changed.price.cancelCost += 900
  changed.price.cancelBasis += 1000
  let calls = 0
  await page.route('**/api/booking', (r) =>
    r.fulfill({
      json:
        ++calls === 1
          ? { id: quote.id, status: 'changed', payment: 'unpaid', quote: changed }
          : { id: 'unrelated', status: 'simulated', payment: 'unpaid' },
    }),
  )
  await page.check('#review input')
  await page.click('#review [type=submit]')
  await expect(page.locator('#review')).toContainText('Angebot geändert')
  await expect(page.locator('#review')).toContainText('439,40')
  await expect(page.locator('#review input')).not.toBeChecked()
  await page.check('#review input')
  await page.click('#review [type=submit]')
  await expect(page.locator('#review')).toContainText('Vorgang wird geprüft')
  await expect(page.locator('#review')).not.toContainText('Test abgeschlossen')
})
test('the March calendar discloses its basis and carries arrival to the form', async ({ page }) => {
  await page.goto('/wohnungen/saphir/')
  await page.locator('#calendar summary').click()
  await page.locator('#calendar input').fill('2027-03')
  const day = page.locator('#calendar [data-day="2027-03-15"]')
  await expect(day.locator('small')).toHaveText('120€')
  await expect(day).toHaveAccessibleName(/15\.03\.2027.*120,00.*Mindestaufenthalt 5/)
  await day.click()
  await expect(page.locator('[name=arrival]')).toHaveValue('2027-03-15')
})
test('changing the group invalidates a previous checkout', async ({ page }) => {
  await page.goto('/')
  await travel(page)
  await page.click(go('rubin'))
  await page.waitForSelector('#review input')
  await page.goBack()
  await page.click('#group')
  await page.selectOption('[name=dogs]', '2')
  await page.click('#apply')
  await page.goForward()
  await expect(page.locator('#review input')).toHaveCount(0)
  await expect(page.locator('#review')).not.toContainText('429,40')
})
test('contact enquiry includes age groups and extras, never private tax reasons', async ({ page }) => {
  await page.goto('/')
  await page.click('#group')
  for (const [key, value] of Object.entries({ children: 1, infants: 1, linen: 2, exempt: 1 })) {
    const select = page.locator('[name=' + key + ']')
    await select.evaluate((e) => {
      const box = e.closest('details')
      if (box) box.open = true
    })
    await select.selectOption(String(value))
  }
  await page.click('#apply')
  await travel(page, '2026-12-09', '2026-12-12')
  await page.click(card('rubin') + ' [data-price] a')
  // The text area is in the HTML before the contact module restores the trip.
  await expect(page).toHaveURL('/kontakt/')
  const field = page.locator('#contact textarea[name=message]')
  await expect(field).toHaveValue(/^Rubin · /)
  const message = await field.inputValue()
  for (const label of ['Kinder', 'Kleinkinder', 'Hund', '2 × Bettwäsche']) expect(message).toContain(label)
  expect(message).not.toContain('Befreit')
  expect(new URL(page.url()).search).toBe('')
})
test('metrics are opt-in only, with no itinerary in the payload', async ({ page }) => {
  await page.goto('/')
  const requests: string[] = []
  page.on('request', (req) => {
    if (req.url().endsWith('/api/events')) requests.push(req.postData()!)
  })
  const enabled = page.waitForResponse('**/api/events')
  await page.check('#statistics')
  expect((await enabled).ok()).toBe(true)
  await travel(page)
  await page.click(go('rubin'))
  await page.waitForSelector('#review input')
  expect(requests.map((r) => JSON.parse(r).action)).toEqual([
    'session',
    'search',
    'available',
    'select',
    'checkout',
  ])
  for (const r of requests) expect(Object.keys(JSON.parse(r))).toEqual(['session', 'action'])
  await page.uncheck('#statistics')
  expect(await page.evaluate(() => sessionStorage.getItem('aq:metrics'))).toBeNull()
})
test('double submit stays isolated and unpaid', async ({ page }, info) => {
  const slug = { chromium: 'saphir', webkit: 'rubin', firefox: 'tuerkis' }[info.project.name]!
  // Each browser reserves a different unit on the isolated orders server.
  await page.goto('http://127.0.0.1:4396/')
  await travel(page, '2027-03-15', '2027-03-22')
  await page.click(go(slug))
  await page.check('#review input')
  const response = page.waitForResponse('**/api/booking')
  await page.locator('#review [type=submit]').evaluate((b: HTMLButtonElement) => {
    b.click()
    b.click()
  })
  const result = await (await response).json()
  expect(result).toMatchObject({ status: 'simulated', payment: 'unpaid' })
  await expect(page.locator('#review')).toContainText(result.id)
  await page.reload()
  await expect(page.locator('#review')).toContainText(result.id)
  await expect(page.locator('#review input')).toHaveCount(0)
})
test('contact checks accepted flag and preserves input', async ({ page }) => {
  await page.goto('/kontakt/')
  await page.fill('input[name=name]', 'Test Gast')
  await page.fill('input[name=email]', 'test@example.invalid')
  await page.fill('textarea', 'Nur ein lokaler Test')
  await page.route('**/api/contact', (r) => r.fulfill({ json: { accepted: false } }), { times: 1 })
  await page.click('#contact button')
  await expect(page.locator('#contact [role=status]')).toContainText('nicht bestätigt')
  await expect(page.locator('textarea')).toHaveValue('Nur ein lokaler Test')
  await page.click('#contact button')
  await expect(page.locator('#contact [role=status]')).toContainText('keine E-Mail')
})
test('accessibility, keyboard, dialogs and no third-party requests', async ({ page, baseURL }) => {
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await axe(page)
  await page.click('#group')
  await axe(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('#group')).toBeFocused()
  await travel(page)
  await expect(page.locator(total('saphir'))).toBeVisible()
  await axe(page)
  await page.click(card('saphir') + ' .photo')
  await page.click('.gallery .all')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#frame')).toContainText('2 /')
  await axe(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('.gallery .all')).toBeFocused()
  await axe(page)
  await page.click(go('saphir'))
  await page.waitForSelector('#review input')
  await axe(page)
  expect(requests.filter((u) => !u.startsWith(baseURL + '/'))).toEqual([])
  expect(requests.filter((u) => u.includes('/api/events'))).toEqual([])
})
test('widths, enlarged text, four languages', async ({ page }) => {
  test.setTimeout(80000)
  for (const prefix of ['/', '/en/', '/nl/', '/da/']) {
    for (const width of [320, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
      await page.goto(prefix)
      await page.evaluate(() => document.fonts.ready)
      const bounds = await page.locator('#search [type=submit]').boundingBox()
      expect(bounds!.y, prefix + width).toBeLessThan(844)
      for (const zoom of [100, 200]) {
        const overflow = await page.evaluate((z) => {
          document.documentElement.style.fontSize = z + '%'
          return document.documentElement.scrollWidth - innerWidth
        }, zoom)
        expect(overflow, prefix + width + ' ' + zoom).toBeLessThanOrEqual(1)
      }
    }
  }
})

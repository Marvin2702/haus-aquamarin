import { expect, test, type Page } from '@playwright/test'
import { units, type Slug } from '../src/lib/contract'

const all = Object.keys(units) as Slug[]
const homes = (page: Page) => page.locator('#wohnungen .apartment-tile[data-slug]')
const chip = (page: Page, key: string) => page.locator('button[data-filter-home="' + key + '"]')
const clear = (page: Page) => page.locator('[data-clear-homes]')

// Check the reading order, not just the number of matches. A non-match stays
// visible and carries a reason instead of vanishing from the list.
async function expectMatches(page: Page, expected: Slug[]) {
  const items = homes(page)
  await expect(items).toHaveCount(all.length)
  await expect
    .poll(() =>
      items.evaluateAll((elements) =>
        elements.map((el) => {
          const reason = el.getAttribute('data-mismatch')
          return reason === null ? 'match' : reason.trim() ? 'mismatch' : 'missing reason'
        }),
      ),
    )
    .toEqual(all.map((_, index) => (index < expected.length ? 'match' : 'mismatch')))
  const order = await items.evaluateAll((elements) => elements.map((el) => el.getAttribute('data-slug')))
  expect(order.slice(0, expected.length).sort()).toEqual([...expected].sort())
  expect([...order].sort()).toEqual([...all].sort())
  await expect(page.locator('#wohnungen .apartment-tile[data-slug]:visible')).toHaveCount(7)
}

test('Mobile filters combine features and replace the conflicting outdoor selection', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  await expectMatches(page, all)
  await chip(page, 'ground').press('Enter')
  await expect(chip(page, 'ground')).toHaveAttribute('aria-pressed', 'true')
  await expectMatches(page, ['saphir', 'rubin', 'bernstein'])
  await chip(page, 'balcony').click()
  await expect(chip(page, 'ground')).toHaveAttribute('aria-pressed', 'false')
  await expect(chip(page, 'balcony')).toHaveAttribute('aria-pressed', 'true')
  await expectMatches(page, ['opal', 'tuerkis', 'topas', 'smaragd'])
  await chip(page, 'bedrooms').click()
  await expectMatches(page, ['opal', 'tuerkis', 'topas'])
  await chip(page, 'balcony').click()
  await expectMatches(page, ['saphir', 'rubin', 'opal', 'tuerkis', 'topas'])
  await chip(page, 'singles').click()
  await expectMatches(page, ['topas'])
  await clear(page).click()
  await expect(page.locator('[data-filter-home][aria-pressed=true]')).toHaveCount(0)
  await expectMatches(page, all)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('The comparison keeps selected filters and sorts within the matching group first', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/wohnungen/')
  await chip(page, 'singles').click()
  await expectMatches(page, ['topas', 'smaragd'])
  await page.locator('#wohnungen [data-layout=compare]').click()
  await expect(page).toHaveURL('/wohnungen/#vergleich')
  await expect(chip(page, 'singles')).toHaveAttribute('aria-pressed', 'true')
  await page.selectOption('#sort-comparison', 'area')
  await expectMatches(page, ['topas', 'smaragd'])
  await expect(homes(page).nth(1)).toHaveAttribute('data-slug', 'smaragd')
  await clear(page).click()
  await chip(page, 'sea').click()
  await expectMatches(page, ['topas'])
  await page.locator('#links a[href="/wohnungen/"]').click()
  await expect(chip(page, 'sea')).toHaveAttribute('aria-pressed', 'true')
  await expectMatches(page, ['topas'])
})

test('Capacity works without travel dates and survives clearing personal filters', async ({ page }) => {
  await page.goto('/wohnungen/')
  await chip(page, 'balcony').click()
  await page.click('#group')
  await page.selectOption('[name=adults]', '5')
  await page.click('#apply')
  await expectMatches(page, ['topas'])
  await clear(page).click()
  await expectMatches(page, ['topas'])
  await expect(page.locator('[name=arrival]')).toHaveValue('')
  await page.locator('#wohnungen [data-layout=compare]').click()
  await expect(page.locator('[name=adults]')).toHaveValue('5')
  await expectMatches(page, ['topas'])
  await page.click('#group')
  await page.selectOption('[name=adults]', '2')
  await page.click('#apply')
  await expectMatches(page, all)
})

test('Server restrictions and personal choices both affect rank until travel dates are cleared', async ({
  page,
}) => {
  await page.goto('/')
  await page.fill('[name=arrival]', '2026-12-14')
  await page.fill('[name=departure]', '2026-12-17')
  await page.click('#search [type=submit]')
  await expect(page.locator('#report')).toContainText('4 / 7')
  await expectMatches(page, ['saphir', 'rubin', 'tuerkis', 'smaragd'])
  await chip(page, 'ground').click()
  await expectMatches(page, ['saphir', 'rubin'])
  await page.locator('#wohnungen [data-layout=compare]').click()
  await expect(page.locator('[data-slug=bernstein] [data-price]')).toContainText('Mindestaufenthalt')
  await expectMatches(page, ['saphir', 'rubin'])
  await expect(page.locator('#report')).toContainText('2 / 3 · Verfügbar')
  await page.click('[data-open-date=arrival]')
  await page.click('[data-clear-dates]')
  await expectMatches(page, ['saphir', 'rubin', 'bernstein'])
  await clear(page).click()
  await expectMatches(page, all)
})

test('Alternative dates and counts follow the active filter even after the search', async ({ page }) => {
  await page.goto('/vergleich/')
  await chip(page, 'sea').click()
  await page.fill('[name=arrival]', '2027-03-15')
  await page.fill('[name=departure]', '2027-03-18')
  await page.click('#search [type=submit]')
  await expect(page.locator('#report')).toContainText('0 / 1 · Verfügbar')
  const alternative = page.locator('#alternatives')
  await expect(alternative).toContainText('Topas')
  await expect(alternative).toContainText('450,00')
  await clear(page).click()
  await expect(alternative).toContainText('Saphir')
  await chip(page, 'sea').click()
  await expect(alternative).toContainText('Topas')
  await alternative.locator('button').click()
  await expect(page.locator('#report')).toContainText('1 / 1 · Verfügbar')
  await expectMatches(page, ['topas'])
  await clear(page).click()
  await expect(page.locator('#report')).toContainText('7 / 7 · Verfügbar')
})

test('A failed availability service never marks the filtered homes as booked', async ({ page }) => {
  await page.route('**/api/search', (route) => route.abort())
  await page.goto('/vergleich/')
  await chip(page, 'ground').click()
  await page.fill('[name=arrival]', '2026-12-14')
  await page.fill('[name=departure]', '2026-12-17')
  await page.click('#search [type=submit]')
  await expect(page.locator('#report')).toContainText('Keine Verbindung')
  await expect(page.locator('[data-home-count]')).toContainText('Verfügbarkeit offen')
  await expectMatches(page, ['saphir', 'rubin', 'bernstein'])
  await expect(page.locator('.apartment-tile[data-status=available]')).toHaveCount(0)
  await expect(homes(page).locator('[data-summary]:not(:empty)')).toHaveCount(0)
})

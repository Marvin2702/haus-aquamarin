import { expect, test, type Page } from '@playwright/test'
import { units, type Slug } from '../src/lib/contract'

const submit = (page: Page) => page.locator('#search [type=submit]')
const tiles = (page: Page) => page.locator('#wohnungen .apartment-tile[data-slug]')
const tile = (page: Page, slug: Slug) => page.locator('#wohnungen .apartment-tile[data-slug="' + slug + '"]')
const layout = (page: Page, view: 'grid' | 'compare') => page.locator('#wohnungen [data-layout=' + view + ']')
async function checkView(page: Page, view: 'grid' | 'compare') {
  await expect(layout(page, view)).toHaveAttribute('aria-pressed', 'true')
  await expect(layout(page, view === 'grid' ? 'compare' : 'grid')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#wohnungen [data-layout]')).toHaveCount(2)
  await expect(tiles(page)).toHaveCount(7)
  await expect(page.locator('#links a[href="/vergleich/"]')).toHaveCount(0)
}

// Compare horizontal placement within the matrix itself, independent of how far
// the guest has scrolled down the page. A new column should not widen the page.
async function checkColumns(page: Page, count: number) {
  const track = page.locator('#wohnungen .apartment-tiles')
  await expect
    .poll(() =>
      track.evaluate((el) => {
        const { left, right } = el.getBoundingClientRect()
        return Array.from(el.querySelectorAll('.apartment-tile')).filter((tile) => {
          const box = tile.getBoundingClientRect()
          const center = box.left + box.width / 2
          return box.width && center > left && center < right
        }).length
      }),
    )
    .toBe(count)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('Checking availability opens missing dates and returns cards without opening the comparison', async ({
  page,
}) => {
  await page.goto('/')
  const search = submit(page)
  await expect(search).toHaveAccessibleName('Verfügbarkeit prüfen')
  await search.press('Enter')
  const picker = page.locator('#date-picker')
  await expect(picker).toBeVisible()
  await expect(picker).toHaveAccessibleName('Anreise wählen')
  await page.keyboard.press('Escape')
  await page.fill('[name=arrival]', '2026-12-14')
  await search.click()
  await expect(picker).toHaveAccessibleName('Abreise wählen')
  await page.keyboard.press('Escape')
  await page.fill('[name=departure]', '2026-12-17')
  await search.click()
  await expect(page.locator('[data-slug=saphir] .sum strong')).toContainText('437,40')
  await checkView(page, 'grid')
  await expect(page).toHaveURL('/')
})

test('Mobile comparison keeps the existing cards and scrolls inside the comparison only', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/wohnungen/')
  await expect(page.locator('h1')).toHaveText('Alle 7 Wohnungen')
  await checkView(page, 'grid')
  const original = await tile(page, 'saphir').elementHandle()
  if (!original) throw Error('The Saphir card is missing')
  await layout(page, 'compare').press('Enter')
  await expect(page).toHaveURL('/wohnungen/#vergleich')
  await checkView(page, 'compare')
  expect(await original.evaluate((node) => node.isConnected)).toBe(true)
  await expect(page.locator('#date-picker')).toBeHidden()
  await checkColumns(page, 2)
  const track = page.locator('#wohnungen .apartment-tiles')
  const scroll = () => track.evaluate((el) => el.scrollLeft)
  await page.click('[data-compare-next]')
  await expect.poll(scroll).toBeGreaterThan(10)
  await page.click('[data-compare-prev]')
  await expect.poll(scroll).toBeLessThan(2)
  await layout(page, 'grid').click()
  await expect(page).toHaveURL('/wohnungen/#wohnungen')
  await checkView(page, 'grid')
  expect(await original.evaluate((node) => node.isConnected)).toBe(true)
  await expect(tile(page, 'saphir').locator('[data-compare-fact=area]')).toBeHidden()
  await page.goBack()
  await expect(page).toHaveURL('/wohnungen/#vergleich')
  await checkView(page, 'compare')
  await page.goForward()
  await expect(page).toHaveURL('/wohnungen/#wohnungen')
  await checkView(page, 'grid')
})

test('Existing comparison URLs open the sortable matrix with seven apartment links', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/vergleich/')
  await checkView(page, 'compare')
  await expect(page.locator('#links [aria-current=page]')).toHaveText('Wohnungen')
  await expect(page.locator('h1')).toHaveText('Wohnungen vergleichen')
  await expect(submit(page)).toHaveAccessibleName('Verfügbarkeit prüfen')
  await checkColumns(page, 3)
  for (const [slug, unit] of Object.entries(units)) {
    const apartment = tile(page, slug as Slug)
    const link = apartment.locator('.tile-title h3 a')
    await expect(link).toHaveText(unit.name)
    await expect(link).toHaveAttribute('href', '/wohnungen/' + slug + '/')
    await expect(apartment.locator('[data-start-rate] strong')).toHaveText(/\S/)
  }
  const sort = page.locator('#sort-comparison')
  await sort.selectOption('area')
  await expect(tiles(page).first()).toHaveAttribute('data-slug', 'topas')
  await expect(tiles(page).last()).toHaveAttribute('data-slug', 'smaragd')
  await sort.selectOption('guests')
  const sizes = await tiles(page).evaluateAll((cards) =>
    cards.map((card) =>
      Number.parseInt(card.querySelector('[data-compare-fact=capacity] dd')!.textContent!, 10),
    ),
  )
  expect(sizes).toEqual([5, 4, 4, 4, 4, 2, 2])
  await sort.selectOption('default')
  await expect(tiles(page).first()).toHaveAttribute('data-slug', 'saphir')
})

test('Manual comparison keeps selected cards and hides only shared facts, never hiding grid cards', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#vergleich')
  await checkView(page, 'compare')
  await page.click('[data-choose-homes]')
  const picker = page.locator('#compare-picker')
  await expect(picker).toBeVisible()
  await expect(picker.locator('[data-pick-home]')).toHaveCount(7)
  await picker.locator('[data-pick-clear]').click()
  await picker.locator('[data-pick-home=saphir]').check()
  await expect(picker.locator('[data-pick-apply]')).toBeDisabled()
  await picker.locator('[data-pick-home=rubin]').check()
  await picker.locator('[data-pick-apply]').click()
  await expect(picker).toBeHidden()
  const visible = page.locator('#wohnungen .apartment-tile:visible')
  await expect(visible).toHaveCount(2)
  await expect(tile(page, 'saphir')).toBeVisible()
  await expect(tile(page, 'rubin')).toBeVisible()
  const area = visible.locator('[data-compare-fact=area]:visible')
  await expect(area).toHaveCount(2)
  await page.locator('[data-differences]').check()
  await expect(area).toHaveCount(0)
  await expect(visible.locator('[data-compare-fact=highlight]:visible')).toHaveCount(2)
  await page.locator('[data-differences]').uncheck()
  await expect(area).toHaveCount(2)
  await page.click('[data-choose-homes]')
  await picker.locator('[data-pick-all]').click()
  await page.keyboard.press('Escape')
  await expect(picker).toBeHidden()
  await expect(visible).toHaveCount(2)
  await layout(page, 'grid').click()
  await checkView(page, 'grid')
  await expect(visible).toHaveCount(7)
})

test('A four-night offer outside the chosen pair does not suppress their five-night alternative', async ({
  page,
}) => {
  await page.goto('/wohnungen/')
  await layout(page, 'compare').click()
  const picker = page.locator('#compare-picker')
  const report = page.locator('#report')
  const alternative = page.locator('#alternatives .suggest')
  const choosePair = async () => {
    await page.click('[data-choose-homes]')
    await picker.locator('[data-pick-clear]').click()
    await picker.locator('[data-pick-home=saphir]').check()
    await picker.locator('[data-pick-home=rubin]').check()
    await picker.locator('[data-pick-apply]').click()
  }
  const expectAlternative = async () => {
    await expect(report).toContainText('0 / 2 · Verfügbar')
    for (const slug of ['saphir', 'rubin'] as const) {
      await expect(tile(page, slug).locator('[data-price]')).toContainText('Mindestaufenthalt · 5 Nächte')
    }
    await expect(tile(page, 'tuerkis')).toBeHidden()
    await expect(alternative).toBeVisible()
    await expect(alternative).toContainText(/(?:Saphir|Rubin) · 15\.03\.2027 – 20\.03\.2027/)
    await expect(page.locator('[name=departure]')).toHaveValue('2027-03-19')
  }
  await choosePair()
  await expect(page.locator('[name=adults]')).toHaveValue('2')
  await page.fill('[name=arrival]', '2027-03-15')
  await page.fill('[name=departure]', '2027-03-19')
  await submit(page).click()
  await expectAlternative()

  await page.click('[data-choose-homes]')
  await picker.locator('[data-pick-all]').click()
  await picker.locator('[data-pick-apply]').click()
  await expect(report).toContainText('1 / 7 · Verfügbar')
  await expect(tile(page, 'tuerkis')).toBeVisible()
  await expect(tile(page, 'tuerkis')).toHaveAttribute('data-status', 'available')
  await expect(alternative).toBeHidden()

  await choosePair()
  await expectAlternative()
})

test('Comparison uses the stay, extras and actual search results through detail and back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.fill('[name=arrival]', '2026-12-14')
  await page.fill('[name=departure]', '2026-12-17')
  await page.click('#group')
  await page.selectOption('[name=dogs]', '1')
  await page.click('[data-party-extras] summary')
  await page.selectOption('[name=linen]', '2')
  await page.click('#apply')
  const price = tile(page, 'saphir').locator('[data-summary] strong')
  await expect(price).toContainText('507,40')
  await layout(page, 'compare').click()
  await expect(page).toHaveURL('/#vergleich')
  await checkView(page, 'compare')
  await expect(price).toBeVisible()
  await expect(price).toContainText('507,40')
  await expect(tile(page, 'bernstein').locator('[data-price]')).toContainText('Mindestaufenthalt')
  await page.selectOption('#sort-comparison', 'price')
  await expect(tiles(page).first()).toHaveAttribute('data-slug', 'smaragd')
  await tile(page, 'saphir').locator('.tile-title h3 a').press('Enter')
  await expect(page).toHaveURL('/wohnungen/saphir/')
  await expect(submit(page)).toHaveAccessibleName('Verfügbarkeit prüfen')
  await expect(page.locator('[name=dogs]')).toHaveValue('1')
  await expect(page.locator('[name=linen]')).toHaveValue('2')
  await expect(page.locator('[data-price] .sum strong')).toContainText('507,40')
  await page.goBack()
  await expect(page).toHaveURL('/#vergleich')
  await checkView(page, 'compare')
  await expect(price).toContainText('507,40')
  await page.click('#group')
  await page.selectOption('[name=dogs]', '0')
  await page.click('#apply')
  await expect(price).toContainText('461,40')
  await page.fill('[name=arrival]', '2026-12-18')
  await expect(page.locator('[name=departure]')).toHaveValue('')
  await expect(price).toHaveCount(0)
  await checkView(page, 'compare')
})

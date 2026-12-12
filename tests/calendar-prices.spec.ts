import { expect, test } from '@playwright/test'

const rates = {
  saphir: 120,
  rubin: 92,
  opal: 75,
  tuerkis: 120,
  topas: 90,
  bernstein: 69,
  smaragd: 69,
} as const

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'))
})

for (const [slug, amount] of Object.entries(rates)) {
  test('Nightly rates in the calendar and date picker · ' + slug, async ({ page }) => {
    await page.goto('/wohnungen/' + slug + '/')
    const calendar = page.locator('#calendar')
    const picker = page.locator('#date-picker')
    await calendar.locator('summary').click()
    await calendar.locator('input').fill('2027-03')
    const date = calendar.locator('[data-day="2027-03-15"]')
    await expect(date.locator('small')).toHaveText(amount + '€')
    await expect(date).toHaveAccessibleName(new RegExp('Mindestaufenthalt ' + (slug === 'tuerkis' ? 4 : 5)))
    await date.click()
    await expect(picker).toBeVisible()
    await expect(picker.locator('.night-note')).toContainText('2 Gäste')
    await expect(picker.locator('.night-note')).toContainText('85 €')
    await expect(picker.locator('.night-note')).toContainText('Testdaten')
    const selected = picker.locator('[data-day="2027-03-15"]')
    await expect(selected).toHaveAttribute('aria-pressed', 'true')
    await expect(selected.locator('small')).toHaveText(amount + '€')
    await expect(picker.locator('.night-notice')).toContainText((slug === 'tuerkis' ? '4' : '5') + ' Nächte')
    await picker.locator('[data-day="2027-03-20"]').click()
    await expect(page.locator('[name=arrival]')).toHaveValue('2027-03-15')
    await expect(page.locator('[name=departure]')).toHaveValue('2027-03-20')
    await expect(page.locator('.unit [data-price] .sum').first()).toContainText(amount * 5 + ',00')
  })
}

test('A closed night is not an arrival but can be the checkout boundary', async ({ page }) => {
  await page.goto('/wohnungen/opal/')
  await page.locator('[data-open-date=arrival]').click()
  const picker = page.locator('#date-picker')
  const boundary = picker.locator('[data-day="2026-12-20"]')
  await expect(boundary).toHaveAttribute('aria-disabled', 'true')
  await expect(boundary.locator('small')).toHaveText('×')
  await picker.locator('[data-day="2026-12-15"]').click()
  await expect(boundary).toHaveAttribute('aria-disabled', 'false')
  await expect(picker.locator('[data-day="2026-12-26"]')).toHaveAttribute('aria-disabled', 'true')
  await boundary.click()
  await expect(page.locator('[name=departure]')).toHaveValue('2026-12-20')
})

test('Month failures never carry over prices from another month', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/wohnungen/smaragd/')
  await page.locator('[data-open-date=arrival]').click()
  const picker = page.locator('#date-picker')
  await expect(picker.locator('[data-day="2026-12-18"] small')).toHaveText('55€')
  await expect(picker.locator('[data-day="2026-12-19"] small')).toHaveText('75€')
  await picker.locator('[data-month-next]').click()
  await expect(picker.locator('.night-note')).toContainText('Keine Tagespreise')
  await expect(picker.locator('[data-rate=known]')).toHaveCount(0)
  await expect(picker.locator('[data-day="2027-01-19"] small')).toHaveText('–')
  expect(await picker.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThan(2)
  await picker.locator('[data-month-prev]').click()
  await expect(picker.locator('[data-day="2026-12-19"] small')).toHaveText('75€')
})

test('Desktop prices are tied to the correct visible month', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 940 })
  await page.goto('/wohnungen/bernstein/')
  await page.locator('[data-open-date=arrival]').click()
  const picker = page.locator('#date-picker')
  await expect(picker.locator('[data-day="2026-12-15"] small')).toHaveText('69€')
  await expect(picker.locator('[data-day="2027-01-15"] small')).toHaveText('–')
  await expect(picker.locator('.night-note')).toContainText('Januar 2027')
  await picker.locator('[data-month-next]').click()
  await picker.locator('[data-month-next]').click()
  await expect(picker.locator('[data-day="2027-03-15"] small')).toHaveText('69€')
  await expect(picker.locator('[data-day="2027-02-15"] small')).toHaveText('–')
})

test('Cancelling a calendar edit keeps the previously quoted stay', async ({ page }) => {
  await page.goto('/wohnungen/rubin/')
  const calendar = page.locator('#calendar')
  await calendar.locator('summary').click()
  await calendar.locator('input').fill('2027-03')
  await calendar.locator('[data-day="2027-03-15"]').click()
  await page.locator('#date-picker [data-day="2027-03-20"]').click()
  await expect(page.locator('.unit [data-price] .sum').first()).toContainText('460,00')
  await calendar.locator('[data-day="2027-03-16"]').click()
  await expect(page.locator('#date-picker [data-edit-date=arrival]')).toContainText('16.03.2027')
  await page.keyboard.press('Escape')
  await expect(page.locator('[name=arrival]')).toHaveValue('2027-03-15')
  await expect(page.locator('[name=departure]')).toHaveValue('2027-03-20')
  await expect(page.locator('.unit [data-price] .sum').first()).toContainText('460,00')
})

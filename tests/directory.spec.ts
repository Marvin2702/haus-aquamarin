import { test, expect } from '@playwright/test'

test('Search is first, a complete stay updates prices automatically and edits clear stale costs', async ({
  page,
}) => {
  await page.goto('/')
  const title = page.locator('.hero')
  const search = page.locator('#search')
  expect((await search.boundingBox())!.y).toBeLessThan((await title.boundingBox())!.y)
  await expect(page.locator('.apartment-tile')).toHaveCount(7)
  await page.fill('input[name=arrival]', '2026-12-14')
  await page.fill('input[name=departure]', '2026-12-17')
  const card = page.locator('.apartment-tile[data-slug=saphir]')
  const amount = card.locator('[data-summary] strong')
  await expect(amount).toContainText('437,40')
  await expect(title).toBeHidden()
  await page.click('#group')
  await page.selectOption('[name=dogs]', 'more')
  await page.fill('input[name=dogs]', '7')
  await page.click('#apply')
  await expect(amount).toContainText('621,40')
  await page.reload()
  await expect(amount).toContainText('621,40')
  await page.click('#group')
  await expect(page.locator('[name=dogs]')).toHaveValue('7')
  await page.fill('input[name=dogs]', '0')
  await page.click('#apply')
  await expect(amount).toContainText('437,40')
  await page.fill('input[name=arrival]', '2026-12-18')
  await expect(page.locator('[name=departure]')).toHaveValue('')
  await expect(page.locator('.sum')).toHaveCount(0)
  await expect(title).toBeVisible()
})

test('Keyboard and gallery controls change just one tile without losing the destination', async ({
  page,
}) => {
  await page.goto('/wohnungen/')
  const card = page.locator('[data-slug=rubin]')
  const img = card.locator('.photo img')
  const original = await img.getAttribute('src')
  await card.locator('.tile-next').click()
  await expect(img).not.toHaveAttribute('src', original!)
  await expect(card.locator('.tile-count')).toContainText('2 /')
  await expect(page.locator('[data-slug=saphir] .tile-count')).toContainText('1 /')
  await card.locator('.tile-next').press('ArrowLeft')
  await expect(img).toHaveAttribute('src', original!)
  await card.locator('a.photo').click()
  await expect(page.locator('h1')).toHaveText('Rubin')
  const gallery = await page.locator('.gallery').boundingBox()
  const search = await page.locator('#search').boundingBox()
  expect(search!.y).toBeLessThan(gallery!.y)
})

test('A delayed calendar toggle never resets a month already chosen by the guest', async ({ page }) => {
  await page.goto('/wohnungen/saphir/')
  const calendar = page.locator('#calendar')
  await calendar.evaluate((el) => {
    const field = el.querySelector('input')!
    el.setAttribute('open', '')
    field.value = '2027-03'
    field.dispatchEvent(new Event('input', { bubbles: true }))
    field.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await expect(calendar.locator('[data-day="2027-03-15"]')).toHaveAccessibleName(/15\.03\.2027.*120,00/)
  await expect(calendar.locator('input')).toHaveValue('2027-03')
  await calendar.locator('summary').click()
  await calendar.locator('summary').click()
  await expect(calendar.locator('input')).toHaveValue('2027-03')
})

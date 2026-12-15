import { expect, test } from '@playwright/test'
import { routes } from '../src/lib/routes'

// Check every template, including all seven apartments, without loading every gallery.
test('One server-rendered booking strip and unique IDs including closed dialogs', async ({
  page,
  request,
}) => {
  for (const { path } of routes.filter((route) => route.lang === 'de')) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(path === '/404/' ? 404 : 200)
    const structure = await page.evaluate(
      (html) => {
        const template = document.createElement('template')
        template.innerHTML = html
        const root = template.content
        const ids = Array.from(root.querySelectorAll('[id]'), (node) => node.id)
        return {
          strips: root.querySelectorAll('.booking-strip').length,
          searches: root.querySelectorAll('#search').length,
          first: !!root.querySelector('main > .booking-strip:first-child form#search .bar'),
          duplicates: ids.filter((id, i) => ids.indexOf(id) !== i),
        }
      },
      await response.text(),
    )
    expect(structure, path).toEqual({ strips: 1, searches: 1, first: true, duplicates: [] })
  }
})

const samples = [
  '/',
  '/vergleich/',
  '/wohnungen/saphir/',
  '/anreise/',
  '/reisefuehrer/',
  '/kontakt/',
  '/buchung/',
  '/404/',
  '/wohnungen/',
]

for (const [width, gap] of [
  [390, 16],
  [1440, 24],
]) {
  test(`Consistent space below navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of samples) {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
      expect(response?.status(), path).toBe(path === '/404/' ? 404 : 200)
      const bar = page.locator('main > .booking-strip:first-child #search .bar')
      await expect(bar, path).toBeVisible()
      // Measure the visible controls, not the wrapper's padding.
      const distance = await bar.evaluate(async (block) => {
        await document.fonts.ready
        const header = document.querySelector('body > header')!
        return block.getBoundingClientRect().top - header.getBoundingClientRect().bottom
      })
      expect(distance, path).toBeCloseTo(gap, 0)
      await expect(page.getByText('Reisedaten ändern', { exact: true }), path).toHaveCount(0)
    }
    await page.fill('#search [name=arrival]', '2027-03-15')
    await page.fill('#search [name=departure]', '2027-03-20')
    await expect(page.locator('[data-slug=saphir] [data-summary] strong')).toBeVisible()
    await expect(page.getByText('Reisedaten ändern', { exact: true })).toHaveCount(0)
    await page.click('#group')
    await expect(page.locator('#party')).toBeVisible()
    const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id))
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })
}

import { expect, test } from '@playwright/test'

// Measure the first visible block rather than the wrapper, which may have its own padding.
const firstBlock = {
  '/': '.booking-strip .bar',
  '/wohnungen/': '.booking-strip .bar',
  '/wohnungen/saphir/': '.unit > .back',
  '/anreise/': '.ha-info-top',
  '/reisefuehrer/': '.ha-info-top',
  '/kontakt/': '.contact-card',
  '/faq/': '.ha-info-top',
  '/ueber-mich/': '.ha-info-top',
  '/404/': '.checkout > .eyebrow',
}

for (const [width, gap] of [
  [390, 16],
  [1440, 24],
]) {
  test(`Consistent space below navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const [path, selector] of Object.entries(firstBlock)) {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
      expect(response?.status(), path).toBe(path === '/404/' ? 404 : 200)
      const distance = await page.locator(selector).evaluate(async (block) => {
        await document.fonts.ready
        const header = document.querySelector('body > header')!
        return block.getBoundingClientRect().top - header.getBoundingClientRect().bottom
      })
      expect(distance, path).toBeCloseTo(gap, 0)
    }
  })
}

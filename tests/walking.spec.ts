import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

for (const width of [320, 1440]) {
  test('Walking groups, map and links stay in sync at ' + width + 'px', async ({ page }) => {
    const external: string[] = []
    page.on('request', (req) => {
      if (new URL(req.url()).origin !== new URL(test.info().project.use.baseURL!).origin)
        external.push(req.url())
    })
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/anreise/#wege')
    await expect(page.locator('#fahrzeiten dt')).toHaveCount(6)
    const group = page.locator('[data-walk-group]:visible')
    const pins = page.locator('[data-walk-pin]:visible')
    const entries = group.locator('[data-walk-stop]')
    const ids = new Set<string>()
    let min = 0
    for (const [limit, count] of [
      [15, 11],
      [30, 3],
      [60, 2],
    ]) {
      const option = page.locator('[data-limit="' + limit + '"]')
      await option.click()
      await expect(option).toHaveAttribute('aria-pressed', 'true')
      await expect(entries).toHaveCount(count)
      await expect(pins).toHaveCount(count)
      const rows = await entries.evaluateAll((nodes) =>
        nodes.map((el) => [el.getAttribute('data-walk-stop')!, el.querySelector('strong')!.textContent!]),
      )
      for (const [id, value] of rows) {
        expect(parseInt(value)).toBeGreaterThan(min)
        expect(parseInt(value)).toBeLessThanOrEqual(limit)
        ids.add(id)
      }
      const hitTargets = await pins.evaluateAll((nodes) =>
        nodes.every((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width >= 44 &&
            r.height >= 44 &&
            el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          )
        }),
      )
      expect(hitTargets).toBe(true)
      await pins.last().click()
      await expect(entries.last()).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('[data-walk-name]')).toHaveText(
        await entries.last().locator('.walking-name').innerText(),
      )
      await entries.first().press('Enter')
      await expect(pins.first()).toHaveAttribute('aria-pressed', 'true')
      const url = new URL((await page.locator('[data-walk-route]').getAttribute('href'))!)
      expect(url.searchParams.get('origin')).toBe('54.1376163,8.8448759')
      expect(url.searchParams.get('travelmode')).toBe('walking')
      expect(url.searchParams.get('destination')).toMatch(/^54\.\d+,8\.\d+$/)
      min = limit
    }
    expect(ids.size).toBe(16)
    await page.click('[data-limit="15"]')
    await expect(entries.first()).toHaveAttribute('aria-pressed', 'true')
    await page.locator('[data-walk-pin="bar"]').click()
    await expect(page.locator('[data-walk-name]')).toContainText('360')
    await page.locator('[data-walk-pin="surf"]').click()
    await expect(page.locator('[data-walk-name]')).toContainText('Wassersport')
    expect(external).toEqual([])
    if (width === 1440) {
      const audit = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(audit.violations).toEqual([])
    }
  })
}
test('All walking and driving destinations are readable without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/anreise/')
    await expect(page.locator('.walking-options')).toBeHidden()
    await expect(page.locator('[data-walk-stop]:visible')).toHaveCount(16)
    await expect(page.locator('[data-walk-stop][href*=walking]')).toHaveCount(16)
    await expect(page.locator('#fahrzeiten dt:visible')).toHaveCount(6)
  } finally {
    await page.close()
  }
})

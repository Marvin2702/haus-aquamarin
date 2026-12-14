import { expect, test } from '@playwright/test'
import { units } from '../src/lib/contract'

test.describe('Touch gallery', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('A swipe and an immediate arrow tap both advance the preview', async ({ page }) => {
    await page.goto('/wohnungen/saphir/')
    const gallery = page.locator('.gallery')
    const main = gallery.locator('[data-picture]').first()
    await gallery.locator('[data-photo-next]').waitFor()
    await gallery.evaluate((g) => g.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const horizontalClaimed = await main.evaluate((el) => {
      const r = el.getBoundingClientRect()
      const emit = (type: string, x: number) => {
        const finger = { clientX: r.left + r.width * x, clientY: r.top + r.height / 2 }
        const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
          touches: type === 'touchend' ? [] : [finger],
          changedTouches: [finger],
        })
        el.dispatchEvent(event)
        return event.defaultPrevented
      }
      emit('touchstart', 0.75)
      const claimed = emit('touchmove', 0.55)
      emit('touchend', 0.25)
      return claimed
    })
    expect(horizontalClaimed).toBe(true)
    await expect(main).toHaveAttribute('data-picture', '1')
    await gallery.locator('[data-photo-next]').tap()
    await expect(main).toHaveAttribute('data-picture', '2')
    await expect(page.locator('#gallery')).toBeHidden()
  })
})

for (const slug of Object.keys(units)) {
  test(
    slug + ' · inline photo arrows wrap and keep the selected image through fullscreen',
    async ({ page }) => {
      await page.goto('/wohnungen/' + slug + '/')
      const gallery = page.locator('.gallery')
      const main = gallery.locator('[data-picture]').first()
      const dialog = page.locator('#gallery')
      const photos = await dialog.locator('li').allTextContents()
      const n = photos.length
      expect(n).toBeGreaterThan(1)

      async function checkInline(index: number) {
        await expect(dialog).toBeHidden()
        await expect(main).toHaveAttribute('data-picture', String(index))
        await expect(gallery.locator('[data-photo-count]')).toHaveText(index + 1 + ' / ' + n)
        await expect(main.locator('img')).toHaveAttribute('alt', photos[index])
      }

      await checkInline(0)
      await gallery.locator('[data-photo-prev]').click()
      await checkInline(n - 1)
      await gallery.locator('[data-photo-next]').click()
      await checkInline(0)
      await main.press('ArrowRight')
      await checkInline(1)
      await main.press('ArrowLeft')
      await checkInline(0)

      await gallery.locator('[data-photo-prev]').click()
      await main.click()
      await expect(dialog).toBeVisible()
      await expect(dialog.locator('#frame')).toHaveText(n + ' / ' + n)
      await expect(dialog.locator('#viewer')).toHaveAttribute('alt', photos[n - 1])
      await page.keyboard.press('ArrowLeft')
      await expect(dialog.locator('#frame')).toHaveText(n - 1 + ' / ' + n)
      await page.keyboard.press('Escape')
      await checkInline(n - 2)
    },
  )
}

import { expect, test } from '@playwright/test'

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } })

test('Mobile navigation and direct contact remain usable without JavaScript', async ({ page }) => {
  for (const prefix of ['/', '/en/', '/nl/', '/da/']) {
    await page.goto(prefix + 'wohnungen/')
    await expect(page.locator('#menu')).toBeHidden()
    await expect(page.locator('#links a:visible')).toHaveCount(6)
    await expect(page.locator('#search')).toBeHidden()
    await expect(page.locator('.apartment-tile:visible')).toHaveCount(7)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const contact = page.locator('.booking-strip noscript > a')
    await expect(contact).toHaveAttribute('href', prefix + 'kontakt/')
    await contact.click()
    await expect(page).toHaveURL(prefix + 'kontakt/')
    await expect(page.locator('.booking-strip')).toBeHidden()
    await expect(page.locator('#contact')).toBeHidden()
    await expect(page.locator('.contact-methods a[href="mailto:iris_borck@mac.com"]')).toBeVisible()
    await expect(page.locator('.contact-methods a[href="tel:+491727952082"]')).toBeVisible()
    await page.locator('#links a[href$="/anreise/"]').click()
    await expect(page).toHaveURL(prefix + 'anreise/')
  }
})

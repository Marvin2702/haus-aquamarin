import { expect, test } from '@playwright/test'

test('Contact channels have short labels and exact destinations without sending anything', async ({
  page,
}) => {
  for (const [prefix, email, phone] of [
    ['/', 'E-Mail', 'Mobiltelefon'],
    ['/en/', 'Email', 'Mobile'],
    ['/nl/', 'E-mail', 'Mobiel'],
    ['/da/', 'E-mail', 'Mobil'],
  ] as const) {
    await page.goto(prefix + 'kontakt/')
    const contact = page.locator('.contact')
    const links = contact.locator('.contact-methods a')
    await expect(links).toHaveText([email, 'WhatsApp', phone])
    for (const link of await links.all()) await expect(link).toBeVisible()
    // Inspect destinations only. Do not open a phone, chat or mail client.
    await expect(links.nth(0)).toHaveAttribute('href', 'mailto:iris_borck@mac.com')
    await expect(links.nth(1)).toHaveAttribute('href', 'https://wa.me/491727952082')
    await expect(links.nth(2)).toHaveAttribute('href', 'tel:+491727952082')
    expect(await contact.innerText()).not.toMatch(/iris_borck@mac\.com|172\s*795\s*2082/i)
    await expect(contact.locator('[data-start-trip]')).toHaveAttribute('href', prefix + 'wohnungen/#reise')
  }
})

test('Booking from Contact opens the travel calendar for a guest without dates', async ({ page }) => {
  await page.goto('/kontakt/')
  const start = page.locator('.contact [data-start-trip]')
  await expect(start).toHaveAccessibleName('Jetzt buchen')
  await start.click()
  await expect(page).toHaveURL('/wohnungen/#reise')
  await expect(page.locator('#date-picker')).toBeVisible()
  await expect(page.locator('[name=arrival]')).toHaveValue('')
})

test('Every personal contact action has a neighbouring booking link to the same calendar', async ({
  page,
}) => {
  for (const path of ['/', '/ueber-mich/', '/faq/', '/bedingungen/', '/langzeit/', '/anreise/']) {
    await page.goto(path)
    const asks = page.locator('a.ask-iris')
    await expect(asks.first(), path).toBeVisible()
    const starts = page.locator('a.ask-iris + a[data-start-trip]')
    await expect(starts, path).toHaveCount(await asks.count())
    for (const ask of await asks.all()) await expect(ask).toHaveAttribute('href', '/kontakt/')
    for (const start of await starts.all()) {
      await expect(start).toBeVisible()
      await expect(start).toHaveAccessibleName('Jetzt buchen')
      await expect(start).toHaveAttribute('href', '/wohnungen/#reise')
    }
  }
})

import { expect, test } from '@playwright/test'

test('Changing the stay in checkout hides the previous offer and checks the same apartment again', async ({
  page,
}) => {
  await page.goto('/wohnungen/')
  await page.fill('#search [name=arrival]', '2027-03-15')
  await page.fill('#search [name=departure]', '2027-03-20')
  await page.click('#search [type=submit]')
  await page.click('[data-slug=saphir] [data-price] .btn')
  await expect(page.locator('#review .sum strong')).toBeVisible()
  await page.fill('#search [name=departure]', '2027-03-22')
  await expect(page.locator('#review')).toBeHidden()
  await expect(page.locator('#report')).toContainText('Verfügbarkeit')
  await page.click('#search [type=submit]')
  await expect(page).toHaveURL(/\/wohnungen\/saphir\/#reise-preis$/)
  await expect(page.locator('#search [name=departure]')).toHaveValue('2027-03-22')
  await expect(page.locator('.unit .sum strong')).toContainText('840')
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('aq:offer') || 'null'))).toBeNull()
})

for (const [origin, directory, party] of [
  ['/anreise/', '/wohnungen/', '2 Gäste · 1 Hund'],
  ['/en/faq/', '/en/wohnungen/', '2 Guests · 1 Dog'],
]) {
  test(`Global search on ${origin} waits for submission and preserves the stay and language`, async ({
    page,
  }) => {
    const searches: string[] = []
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/search')
        searches.push(new URL(request.frame().url()).pathname)
    })
    const submit = page.locator('#search [type=submit]')
    const arrival = page.locator('#search [name=arrival]')
    const departure = page.locator('#search [name=departure]')
    const picker = page.locator('#date-picker')
    async function checkStay() {
      await expect(arrival).toHaveValue('2027-03-15')
      await expect(departure).toHaveValue('2027-03-20')
      await expect(page.locator('[data-date=arrival]')).toContainText('15')
      await expect(page.locator('[data-date=departure]')).toContainText('20')
      await expect(page.locator('#group [data-guests]')).toHaveText(party)
      await expect(page.locator('#search [name=dogs]')).toHaveValue('1')
    }

    await page.goto(origin)
    await submit.click()
    await expect(picker).toBeVisible()
    await page.keyboard.press('Escape')
    await arrival.fill('2027-03-15')
    await submit.click()
    await expect(picker).toBeVisible()
    await page.keyboard.press('Escape')
    await departure.fill('2027-03-20')
    await page.click('#group')
    await page.selectOption('#party [name=dogs]', '1')
    await page.click('#apply')
    await checkStay()
    // Let the directory's 450 ms automatic search window pass on the information page.
    await page.waitForTimeout(700)
    expect(new URL(page.url()).pathname).toBe(origin)
    expect(searches).toEqual([])

    await submit.click()
    await expect(page).toHaveURL((url) => url.pathname === directory)
    await checkStay()
    await expect(page.locator('.apartment-tile[data-slug=saphir] .sum strong')).toContainText('646')
    expect(searches).toEqual([directory])

    await page.goto(origin)
    await checkStay()
    await page.waitForTimeout(700)
    expect(new URL(page.url()).pathname).toBe(origin)
    expect(searches).toEqual([directory])
  })
}

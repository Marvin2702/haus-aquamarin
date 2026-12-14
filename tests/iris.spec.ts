import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

test('Iris’ local fonts, colours and profile are reachable on mobile and desktop', async ({ page }) => {
  const remote: string[] = []
  const origin = new URL(test.info().project.use.baseURL!).origin
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) remote.push(request.url())
  })
  for (const [lang, prefix, name] of [
    ['de', '/', 'Über mich'],
    ['en', '/en/', 'About me'],
    ['nl', '/nl/', 'Over mij'],
    ['da', '/da/', 'Om mig'],
  ] as const) {
    const mobile = lang === 'de' || lang === 'nl'
    await page.setViewportSize({ width: mobile ? 320 : 1440, height: mobile ? 568 : 940 })
    await page.goto(prefix)
    const home = page.locator('.host')
    await expect(home.getByRole('link', { name, exact: true })).toHaveAttribute(
      'href',
      prefix + 'ueber-mich/',
    )
    if (mobile) await page.locator('#menu').click()
    await page.locator('#links').getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(origin + prefix + 'ueber-mich/')
    const about = page.locator('.ha-info-about')
    await expect(about.locator('h1')).toContainText('Iris')
    await expect(about.locator('.ha-info-top img')).toHaveAttribute('alt', /Iris.*Mia/)
    await expect(about.locator('.ha-info-top .ask-iris')).toHaveAttribute('href', prefix + 'kontakt/')
    await expect(about.locator('.ha-info-top [data-start-trip]')).toHaveAttribute(
      'href',
      prefix + 'wohnungen/#reise',
    )
    await expect(page.locator('#links [aria-current=page]')).toHaveText(name)
    await expect(page.locator('footer').getByRole('link', { name, exact: true })).toHaveAttribute(
      'href',
      prefix + 'ueber-mich/',
    )
    const appearance = await page.evaluate(async () => {
      await document.fonts.ready
      const heading = getComputedStyle(document.querySelector('h1')!)
      const copy = getComputedStyle(document.body)
      const action = getComputedStyle(document.querySelector('.ha-info-top [data-start-trip]')!)
      return {
        heading: heading.fontFamily,
        text: copy.fontFamily,
        loaded: Array.from(document.fonts)
          .filter((f) => f.status === 'loaded')
          .map((f) => f.family.replace(/["']/g, ''))
          .sort(),
        colour: copy.color,
        accent: action.backgroundColor,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      }
    })
    expect(appearance.heading).toContain('Manrope')
    expect(appearance.text).toContain('Source Sans 3')
    expect(appearance.loaded).toEqual(expect.arrayContaining(['Manrope', 'Source Sans 3']))
    expect(appearance.colour).toBe('rgb(30, 55, 90)')
    expect(appearance.accent).toBe('rgb(67, 181, 174)')
    expect(appearance.overflow).toBeLessThan(2)
    if (lang === 'de') {
      const audit = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(audit.violations).toEqual([])
    }
  }
  expect(remote).toEqual([])
})

test('Profile links from the former contact page retain their destinations and language', async ({
  page,
}) => {
  for (const [anchor, path] of Object.entries({
    Kontakt: 'kontakt',
    agb: 'bedingungen',
    AGBundBuchungsbedingungen: 'bedingungen',
    Datenschutzerklaerung: 'datenschutz',
    Impressum: 'impressum',
  })) {
    const prefix = anchor === 'Kontakt' ? '/da/' : '/'
    await page.goto(prefix + 'ueber-mich/#' + anchor)
    await expect(page).toHaveURL(new URL(prefix + path + '/', test.info().project.use.baseURL).href)
  }
  await expect(page.locator('.ha-info-legal details')).toContainText('SIL OPEN FONT LICENSE')
})

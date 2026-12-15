import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

const guide = '/reisefuehrer/'
const currentCluster = '[data-cluster][aria-current=location]'
const choices = '[data-map] > [data-map-choices]'

async function expectAnchoredChoices(page: Page) {
  await expect(page.locator(choices)).toBeVisible()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect
    .poll(() =>
      page.locator('[data-map]').evaluate((map, selector) => {
        const bounds = map.getBoundingClientRect()
        const list = map.querySelector('[data-map-choices]')!.getBoundingClientRect()
        const pin = map.querySelector(selector)!.getBoundingClientRect()
        // The chooser must fit inside the map and stay within one pin width of its anchor.
        const overflow = Math.max(
          bounds.left - list.left,
          bounds.top - list.top,
          list.right - bounds.right,
          list.bottom - bounds.bottom,
        )
        const dx = Math.max(0, list.left - pin.right, pin.left - list.right)
        const dy = Math.max(0, list.top - pin.bottom, pin.top - list.bottom)
        return overflow <= 1 && Math.hypot(dx, dy) <= pin.width
      }, currentCluster),
    )
    .toBe(true)
}

async function keyboardAndContrast(page: Page) {
  const result = await new AxeBuilder({ page })
    .include('.ha-info')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(result.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])).toEqual([])
}
test('Travel guide · clusters, shared coordinates, zoom, keyboard and local map data', async ({
  page,
  baseURL,
}) => {
  // Firefox can preload styles and scripts while page.url() is still about:blank.
  const origin = new URL(baseURL!).origin
  const foreign: string[] = []
  const errors: string[] = []
  page.on('request', (req) => {
    if (new URL(req.url()).origin !== origin) foreign.push(req.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(guide)
  await expect(page.locator('[data-map] [data-pin]').first()).toBeVisible()
  await expect(page.locator('#travel-map [data-active] h3')).toHaveText('Familienlagune Perlebucht')
  const cluster = page.locator(currentCluster)
  const options = page.locator(choices + ' [data-options] [data-option]')
  await cluster.focus()
  await page.keyboard.press('Enter')
  await expectAnchoredChoices(page)
  await expect(options.first()).toBeFocused()
  await expect(page.locator('[data-option=lagune]')).toBeVisible()
  await expect(page.locator('[data-option=schlafstrandkorb]')).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect(options.nth(1)).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(options.first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator(choices)).toBeHidden()
  await expect(cluster).toBeFocused()
  await page.keyboard.press('Enter')
  await page.locator('[data-option=schlafstrandkorb]').press('Enter')
  await expect(page.locator(choices)).toBeHidden()
  await expect(page.locator('[data-active] h3')).toContainText('Strandkorb')
  await expect(page.locator('[data-active] a[target]')).toHaveAttribute('href', /\/schlafstrandkorb$/)
  const base = page.locator('svg[data-base]')
  const before = await base.getAttribute('viewBox')
  await page.locator('[data-more]').click()
  await expect(base).not.toHaveAttribute('viewBox', before!)
  const zoomed = await base.getAttribute('viewBox')
  await page.locator('[data-canvas]').focus()
  await page.keyboard.press('ArrowDown')
  await expect(base).not.toHaveAttribute('viewBox', zoomed!)
  await page.locator('[data-fit]').click()
  await expect(page.locator('[data-pin=seehundstation]')).toBeVisible()
  await page.locator('[data-pin=seehundstation]').click()
  await expect(page.locator(choices)).toBeHidden()
  await expect(page.locator('[data-active]')).toContainText('Luftlinie')
  await page.locator('#view-map').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#view-list')).toBeFocused()
  await expect(page.locator('#travel-list [data-place]')).toHaveCount(25)
  await page.keyboard.press('End')
  await expect(page.locator('#view-trip')).toBeFocused()
  await expect(page.locator('[data-empty]')).toBeVisible()
  await page.keyboard.press('Home')
  await expect(page.locator('#view-map')).toBeFocused()
  await page.locator('[data-town]').click()
  const download = page.waitForEvent('download')
  await page.locator('[data-download]').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('buesum-osm-odbl.json')
  expect(await file.failure()).toBeNull()
  expect(foreign).toEqual([])
  expect(errors).toEqual([])
})

test('Travel guide · move from a cluster to its options without a click or focus change', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 980 })
  await page.goto(guide)
  const canvas = page.locator('[data-canvas]')
  const cluster = page.locator(currentCluster)
  const popup = page.locator(choices)
  await expect(cluster).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await canvas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await canvas.focus()
  await cluster.hover()
  await expectAnchoredChoices(page)
  await expect(canvas).toBeFocused()
  const marker = (await cluster.boundingBox())!
  const list = (await popup.boundingBox())!
  const right = list.x > marker.x
  const midway = right ? (marker.x + marker.width + list.x) / 2 : (list.x + list.width + marker.x) / 2
  await page.mouse.move(midway, marker.y + marker.height / 2 + 17, { steps: 4 })
  // Deliberately pause longer than the ordinary pointer-leave delay.
  await page.waitForTimeout(420)
  await expect(popup).toBeVisible()
  await expect(cluster).toHaveAttribute('aria-expanded', 'true')
  const option = popup.locator('[data-option=schlafstrandkorb]')
  await expect(option).toBeInViewport()
  const box = (await option.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 })
  await expect(popup).toBeVisible()
  expect(
    await option.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
    }),
  ).toBe(true)
  await page.mouse.down()
  await page.mouse.up()
  await expect(popup).toBeHidden()
  await expect(page.locator('[data-active] [data-place]')).toHaveAttribute('data-place', 'schlafstrandkorb')

  await cluster.click()
  await expectAnchoredChoices(page)
  await page.locator('[data-position]').hover()
  await expect(popup).toBeVisible()
  await page.mouse.down()
  await expect(popup).toBeHidden()
  await page.mouse.up()
  await expect(page.locator('[data-active] [data-place]')).toHaveAttribute('data-place', 'schlafstrandkorb')
})

test('Travel guide · #reise opens the itinerary without starting a date search', async ({ page }) => {
  await page.goto(guide + '#reise')
  await expect(page.locator('#view-trip')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#travel-trip')).toBeVisible()
  await expect(page.locator('[data-empty]')).toBeVisible()
  await expect(page.locator('[name=arrival]')).toHaveValue('')
  await expect(page.locator('[name=departure]')).toHaveValue('')
  await expect(page.locator('#date-picker')).toBeHidden()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
})

test('Travel guide · dates, dog, extras and saved outings survive language, reload and return', async ({
  page,
}) => {
  await page.goto('/wohnungen/')
  await page.locator('[name=arrival]').fill('2026-12-14')
  await page.locator('[name=departure]').fill('2026-12-17')
  await page.click('#group')
  await page.selectOption('[name=dogs]', '1')
  await page
    .locator('#party details')
    .filter({ has: page.locator('[name=linen]') })
    .locator('summary')
    .click()
  await page.selectOption('[name=linen]', '2')
  await page.click('#apply')
  await page.click('footer a[href="/reisefuehrer/"]')
  await page.click('[data-filter=hund]')
  const detail = page.locator('[data-active]')
  await expect(detail).toContainText('900 m')
  await expect(detail).toContainText('12 min')
  await expect(detail.locator('.travel-stay')).toHaveAttribute('href', '/wohnungen/bernstein/')
  await detail.locator('[data-save]').click()
  await page.click('#view-list')
  await page.click('[data-filter=regen]')
  await page.click('#travel-list [data-save=meerzeit]')
  await page.click('#view-trip')
  await expect(page.locator('[data-saved] [data-place]:visible')).toHaveCount(2)
  await expect(page.locator('[data-party]')).toContainText('1 × Hund')
  await expect(page.locator('[data-party]')).toContainText('2 × Bettwäsche')
  await expect(page.locator('[data-dates]')).toContainText('2026')
  await page.reload()
  for (const lang of ['en', 'nl', 'da', 'de']) {
    await page.click('.lang summary')
    await page.click('.lang a[lang=' + lang + ']')
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('[data-saved] [data-place]:visible')).toHaveCount(2)
  }
  await page.click('[data-saved] [data-save=meerzeit]')
  await expect(page.locator('[data-count]')).toHaveText('1')
  await page.click('[data-saved] [data-show=hundestrand]')
  await expect(detail.locator('h3')).toContainText('Hundestrand')
  await detail.locator('.travel-stay').click()
  for (const [key, value] of Object.entries({
    arrival: '2026-12-14',
    departure: '2026-12-17',
    dogs: '1',
    linen: '2',
  }))
    await expect(page.locator('[name=' + key + ']')).toHaveValue(value)
  await page.goBack()
  await expect(page.locator('[data-active] [data-save=hundestrand]')).toHaveAttribute('aria-pressed', 'true')
})

test('Travel guide · four languages, reflow, walking distances and accessible panels', async ({ page }) => {
  test.setTimeout(80000)
  for (const [lang, width] of [
    ['de', 320],
    ['en', 390],
    ['nl', 430],
    ['da', 768],
    ['de', 1440],
  ] as const) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto((lang === 'de' ? '' : '/' + lang) + guide)
    await expect(page.locator('[data-canvas]')).toBeVisible()
    await expect(page.locator('#wege dl').first().locator('dt')).toHaveCount(16)
    await expect(page.locator('#wege dl').last().locator('dt')).toHaveCount(6)
    await page.click('[data-filter=region]')
    await expect(page.locator('[data-pin=landesmuseum]')).toBeVisible()
    for (const tab of ['map', 'list', 'trip']) {
      await page.click('#view-' + tab)
      await expect(page.locator('#travel-' + tab)).toBeVisible()
      if (tab === 'list') await expect(page.locator('#travel-list [data-place]:visible')).toHaveCount(4)
      if (width === 320) await keyboardAndContrast(page)
      for (const size of [100, 200]) {
        await page.evaluate((n) => (document.documentElement.style.fontSize = n + '%'), size)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
      await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    }
  }
})

test('Travel guide · no storage and no JavaScript remain usable', async ({ page, browser, baseURL }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw Error('disabled')
      },
    }),
  )
  await page.goto(guide)
  await page.click('[data-active] [data-save]')
  await expect(page.locator('[data-blocked]')).toBeVisible()
  await page.click('#view-trip')
  await expect(page.locator('[data-saved] [data-place]')).toBeVisible()
  const plain = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await plain.goto(guide)
    await expect(plain.locator('#travel-list [data-place]:visible')).toHaveCount(25)
    await expect(plain.locator('#travel-list [data-show]:visible')).toHaveCount(0)
    await expect(plain.locator('#hund a.ha-info-stay')).toHaveAttribute('href', '/wohnungen/bernstein/')
  } finally {
    await plain.close()
  }
})
test('Travel guide · touch selection, regional pins and apartment capacity', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true })
  const page = await context.newPage()
  try {
    await page.goto('/wohnungen/')
    await page.tap('#group')
    await page.selectOption('[name=children]', '1')
    await page.tap('#apply')
    await page.tap('footer a[href="/reisefuehrer/"]')
    await page.tap('[data-filter=hund]')
    await expect(page.locator('[data-active] .travel-stay')).toHaveAttribute('href', '/wohnungen/saphir/')
    await page.tap('[data-filter=all]')
    await page.tap(currentCluster)
    await expectAnchoredChoices(page)
    await page.tap('[data-option=lagune]')
    await expect(page.locator(choices)).toBeHidden()
    await expect(page.locator('[data-active] [data-place]')).toHaveAttribute('data-place', 'lagune')
    await page.tap('[data-active] [data-save]')
    await page.tap('[data-filter=region]')
    await page.tap('[data-pin=landesmuseum]')
    await page.tap('[data-active] [data-save]')
    await page.tap('#view-trip')
    await expect(page.locator('[data-saved] [data-place]:visible')).toHaveCount(2)
  } finally {
    await context.close()
  }
})

test('Travel guide · scrollable topics, destination arrows and selecting a card', async ({ page }) => {
  await page.goto(guide)
  const strip = page.locator('[data-filter-strip]')
  const detail = page.locator('[data-active] [data-place]')
  await page.locator('[data-nudge="1"]').click()
  await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(5)
  await expect(page.locator('[data-nudge="-1"]')).toBeVisible()
  await page.locator('[data-filter=region]').click()
  await expect(page.locator('[data-position]')).toContainText('1 / 4')
  await page.locator('.travel-arrows [data-step="-1"]').click()
  await expect(page.locator('[data-position]')).toContainText('4 / 4')
  await page.locator('.travel-arrows [data-step="1"]').click()
  await expect(page.locator('[data-position]')).toContainText('1 / 4')
  await page.locator('[data-filter=all]').click()
  await page.locator('.travel-arrows [data-step="1"]').click()
  await expect(detail).toHaveAttribute('data-place', 'hundestrand')
  await expect(page).toHaveURL(/#karte-hundestrand$/)
  await page.locator('#view-list').click()
  await page.locator('#travel-list [data-place=sauna] h3').click()
  await expect(detail).toHaveAttribute('data-place', 'sauna')
  await expect(page.locator('#view-map')).toHaveAttribute('aria-selected', 'true')
  await page.locator('[data-active] [data-save]').click()
  await page.locator('#view-trip').click()
  await expect(page.locator('[data-saved] [data-place=sauna]')).toBeVisible()
})

test('Travel guide · smooth map controls, pointer drag and returning to Büsum', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(guide)
  await expect(page.locator('[data-pin]').first()).toBeVisible()
  const canvas = page.locator('[data-canvas]')
  const svg = page.locator('svg[data-base]')
  const original = await svg.getAttribute('viewBox')
  const width = Number(original!.split(' ')[2])
  await canvas.dblclick({ position: { x: 108, y: 270 } })
  await expect
    .poll(async () => Number((await svg.getAttribute('viewBox'))!.split(' ')[2]))
    .toBeLessThan(width * 0.62)
  const camera = await svg.getAttribute('viewBox')
  const startX = Number(camera!.split(' ')[0])
  const bounds = (await canvas.boundingBox())!
  await page.mouse.move(bounds.x + 108, bounds.y + 270)
  await page.mouse.down()
  await page.mouse.move(bounds.x + 188, bounds.y + 290, { steps: 10 })
  await page.mouse.up()
  await expect
    .poll(async () => Number((await svg.getAttribute('viewBox'))!.split(' ')[0]))
    .toBeLessThan(startX - 100)
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await page.locator('[data-fit]').click()
  await expect(page.locator('[data-pin=seehundstation]')).toBeVisible()
  await page.locator('[data-town]').click()
  await expect(svg).toHaveAttribute('viewBox', original!)
  await expect(page.locator('[data-town]')).toHaveAttribute('aria-pressed', 'true')
})

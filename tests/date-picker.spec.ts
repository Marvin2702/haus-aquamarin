import { test, expect, type Locator, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

type Endpoint = 'arrival' | 'departure'
const endpoints = ['arrival', 'departure'] as const
const opener = (page: Page, key: Endpoint) => page.locator('.date-field button[data-open-date=' + key + ']')
const value = (page: Page, key: Endpoint) => page.locator('input[type=date][name=' + key + ']')
const picker = (page: Page) => page.locator('dialog#date-picker')
const day = (page: Page, iso: string) => picker(page).locator('button[data-day="' + iso + '"]:visible')
const arrive = '2026-12-14'
const leave = '2026-12-17'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'))
  await page.goto('/')
})

// The previous bug disappeared after blur. Check the actual caption while the calendar
// is open, including opacity on its ancestors (Playwright considers opacity:0 visible).
async function readable(page: Page, selected: boolean) {
  for (const key of endpoints) {
    const trigger = opener(page, key)
    const caption = trigger.locator('[data-date=' + key + ']')
    await expect(trigger.locator('b')).toBeVisible()
    await expect(caption).toBeVisible()
    await expect(caption).toHaveText(selected ? (key === 'arrival' ? /14/ : /17/) : /\S/)
    await expect
      .poll(() =>
        caption.evaluate((el) => {
          for (let node: Element | null = el; node; node = node.parentElement) {
            const css = getComputedStyle(node)
            if (css.visibility !== 'visible' || Number(css.opacity) === 0) return false
          }
          return !['transparent', 'rgba(0, 0, 0, 0)'].includes(getComputedStyle(el).color)
        }),
      )
      .toBe(true)
  }
}

async function dates(page: Page, selected: boolean) {
  await expect(value(page, 'arrival')).toHaveValue(selected ? arrive : '')
  await expect(value(page, 'departure')).toHaveValue(selected ? leave : '')
}

for (const [width, height, touch] of [
  [320, 620, true],
  [390, 844, true],
  [1440, 960, false],
] as const) {
  test.describe('Date range at ' + width + ' px', () => {
    test.use({ viewport: { width, height }, hasTouch: touch })
    const press = (node: Locator) => (touch ? node.tap() : node.click())

    test('Both dates stay legible on open, dismiss and reopen, empty and filled', async ({ page }) => {
      const dialog = picker(page)
      for (const selected of [false, true]) {
        if (selected) {
          await press(opener(page, 'arrival'))
          await press(day(page, arrive))
          await expect(dialog).toBeVisible()
          await press(day(page, leave))
          await expect(dialog).toBeHidden()
          await expect(page.locator('[data-slug=saphir] .sum strong')).toContainText('437,40')
        }
        await dates(page, selected)
        await readable(page, selected)
        for (const key of endpoints) {
          await press(opener(page, key))
          await expect(dialog).toBeVisible()
          await readable(page, selected)
          await expect(day(page, arrive)).toBeVisible()
          if (selected) await expect(dialog.locator('[data-clear-dates]')).toBeVisible()
          await press(dialog.locator('[data-dismiss]'))
          await expect(dialog).toBeHidden()
          await readable(page, selected)
          await dates(page, selected)
        }
      }
    })

    test('Departure first and a cancelled partial selection never lose the saved stay', async ({ page }) => {
      const dialog = picker(page)
      await press(opener(page, 'departure'))
      await press(day(page, leave))
      await expect(dialog).toBeVisible()
      await press(day(page, arrive))
      await expect(dialog).toBeHidden()
      await dates(page, true)
      await press(opener(page, 'arrival'))
      await press(day(page, '2026-12-11'))
      await expect(dialog).toBeVisible()
      await press(dialog.locator('[data-dismiss]'))
      await expect(dialog).toBeHidden()
      await dates(page, true)
      await page.reload()
      await dates(page, true)
      await readable(page, true)
    })
  })
}

test('Compact month navigation keeps past dates disabled and restores focus on Escape', async ({ page }) => {
  const trigger = opener(page, 'arrival')
  const dialog = picker(page)
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await expect(day(page, '2026-12-08')).toBeDisabled()
  await expect(day(page, '2027-01-14')).toHaveCount(0)
  await dialog.locator('[data-month-next]').click()
  await expect(day(page, '2027-01-14')).toBeVisible()
  await dialog.locator('[data-month-prev]').click()
  await day(page, arrive).click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await dates(page, false)
})

test('Two-month view supports keyboard date selection and accessible dialog controls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await opener(page, 'arrival').focus()
  await page.keyboard.press('Enter')
  const dialog = picker(page)
  await expect(dialog).toBeVisible()
  await expect(day(page, arrive)).toBeVisible()
  await expect(day(page, '2027-01-14')).toBeVisible()
  await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  const audit = await new AxeBuilder({ page })
    .include('#date-picker')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(audit.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])).toEqual([])
  await day(page, '2026-12-13').focus()
  await page.keyboard.press('ArrowRight')
  await expect(day(page, arrive)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await day(page, '2026-12-16').focus()
  await page.keyboard.press('ArrowRight')
  await expect(day(page, leave)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await dates(page, true)
  await readable(page, true)
})

test('Guest and dog controls recalculate, cancel and clear without a stale price', async ({ page }) => {
  await opener(page, 'arrival').click()
  await day(page, arrive).click()
  await day(page, leave).click()
  await page.click('#group')
  const more = page.locator('[data-count-key=dogs][data-step="1"]')
  const less = page.locator('[data-count-key=dogs][data-step="-1"]')
  await expect(less).toBeDisabled()
  await more.click()
  await more.click()
  await less.click()
  await page.click('#apply')
  await expect(page.locator('[data-guests]')).toContainText('1 Hund')
  await expect(page.locator('[data-slug=saphir] .sum strong')).toContainText('483,40')
  await page.click('#group')
  await more.click()
  await page.keyboard.press('Escape')
  await expect(page.locator('[name=dogs]')).toHaveValue('1')
  await opener(page, 'departure').click()
  await page.click('[data-clear-dates]')
  await dates(page, false)
  await expect(page.locator('.sum')).toHaveCount(0)
  await expect(page.locator('[data-guests]')).toContainText('1 Hund')
})

test('The compact calendar stays in place on year change and guest actions remain reachable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await opener(page, 'arrival').click()
  const next = picker(page).locator('[data-month-next]')
  const top = (await next.boundingBox())!.y
  await day(page, '2026-12-29').click()
  await next.click()
  await expect(day(page, '2027-01-03')).toBeVisible()
  expect(Math.abs((await next.boundingBox())!.y - top)).toBeLessThan(2)
  await day(page, '2027-01-03').click()
  await expect(value(page, 'arrival')).toHaveValue('2026-12-29')
  await expect(value(page, 'departure')).toHaveValue('2027-01-03')
  await page.click('#group')
  const apply = page.locator('#apply')
  await expect(apply).toBeInViewport({ ratio: 0.98 })
  await page.locator('#party details summary').first().click()
  await page.locator('#party [name=chair]').scrollIntoViewIfNeeded()
  await expect(apply).toBeInViewport({ ratio: 0.98 })
  await apply.click()
  await expect(page.locator('#party')).not.toBeVisible()
})

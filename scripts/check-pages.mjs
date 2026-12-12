import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve, sep } from 'node:path'

// Local by default. The public smoke test only permits anonymous GETs under the project prefix.
const remote = process.argv.includes('--public')
const base = 'https://marvin2702.github.io/haus-aquamarin/'
const root = resolve('.work/pages/client')
const browser = await chromium.launch()
try {
  for (const [prefix, width] of [
    ['', 1440],
    ['en/', 390],
    ['nl/', 320],
    ['da/', 768],
  ]) {
    const errors = []
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(12000)
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
    let releaseScript
    const loading = new Promise((resolve) => {
      releaseScript = resolve
    })
    await page.route('**/*', async (route) => {
      const request = route.request()
      const address = request.url()
      if (!address.startsWith(base) || request.method() !== 'GET' || address.includes('/api/')) {
        errors.push(request.method() + ' ' + address)
        return route.abort()
      }
      if (
        prefix === 'en/' &&
        address.includes('Search.astro') &&
        request.frame().url().includes('/wohnungen/')
      )
        await loading
      if (remote) return route.continue()
      const path = resolve(
        root,
        address.slice(base.length).split('?')[0] + (address.endsWith('/') ? 'index.html' : ''),
      )
      assert(path.startsWith(root + sep))
      return route.fulfill({ path })
    })
    try {
      const start = base + prefix
      assert.equal((await page.goto(start))?.status(), 200)
      assert.equal(await page.locator('html').getAttribute('lang'), prefix.slice(0, 2) || 'de')
      assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex,nofollow')
      await page.locator('.pages-note').waitFor()
      await page.click('#heroNext')
      await page.locator('img[src$="/haus.webp"]#panorama').evaluate((img) => img.decode())
      await page.click('#demo-stay')
      await page.locator('[data-slug="saphir"] [data-price] .btn').waitFor()
      assert.equal(await page.locator('[data-status="available"]').count(), 7)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.locator('[data-slug="saphir"] a.photo').click()
      assert.equal(page.url(), start + 'wohnungen/saphir/')
      if (prefix !== 'en/') await page.locator('[data-price] .btn[href]').waitFor()
      await page.click('#calendar summary')
      releaseScript()
      await page.locator('.day').first().waitFor()
      assert.equal(await page.locator('.day').count(), 31)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.locator('[data-price] .btn[href]').click()
      assert.equal(page.url(), start + 'buchung/')
      await page.check('#review input[type=checkbox]')
      await page.click('#review button[type=submit]')
      await page.locator('#review [role=status]').filter({ hasText: 'DEMO-' }).waitFor()
      await page.goto(start + 'kontakt/')
      assert.equal(await page.locator('#contact, #statistics').count(), 0)
      await page.locator('#inquiry').waitFor()
      assert.deepEqual(errors, [])
      console.log(remote ? 'Public' : 'Local', start, width, 'OK')
    } catch (error) {
      console.error(page.url(), errors)
      throw error
    } finally {
      releaseScript()
      await page.close()
    }
  }
} finally {
  await browser.close()
}

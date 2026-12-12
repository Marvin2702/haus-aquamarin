// Explicit, read-only export of public two-guest nightly rates. No reservation records.
import { setTimeout as wait } from 'node:timers/promises'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { units } from '../src/lib/contract.ts'
import { addDays, validBase, windowAt } from '../src/server/pricing.ts'
const start = windowAt(new Date()).today.slice(0, 7)
const months = {}
const stamps = []
async function load(slug, month) {
  const u = new URL('https://api.nordsee-buesum-fewo.de/calendar')
  u.search = new URLSearchParams({ apartment: slug, month })
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await fetch(u, { redirect: 'error', signal: AbortSignal.timeout(15000) })
    if (r.ok) return r.json()
    if (r.status !== 429 && r.status < 500) throw Error(slug + ' ' + month + ' HTTP ' + r.status)
    const delay = Number(r.headers.get('retry-after')) || 60
    console.log('Pause', delay, slug, month)
    await wait(Math.max(60, delay) * 1000)
  }
  throw Error('Rate export interrupted. Retaining last good file.')
}
for (let i = 0; i < 18; i++) {
  const d = new Date(start + '-01T00:00:00Z')
  d.setUTCMonth(d.getUTCMonth() + i)
  const month = d.toISOString().slice(0, 7)
  const size = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  months[month] = {}
  for (const slug of Object.keys(units)) {
    const a = await load(slug, month)
    assert(
      a.apartment === slug &&
        a.month === month &&
        a.currency === 'EUR' &&
        a.priceBasis === 'dailyBase' &&
        [2, undefined].includes(a.baseGuests),
    )
    assert(
      Date.parse(a.expiresAt) > Date.now() &&
        Date.parse(a.updatedAt) <= Date.now() + 10000 &&
        a.days.length === size,
    )
    stamps.push(a.updatedAt)
    months[month][slug] = a.days.map((row, j) => {
      assert.equal(row.date, addDays(month + '-01', j))
      if (row.availability !== 'available' || row.priceStatus !== 'known') return null
      assert(validBase(row.priceCents))
      return [
        row.priceCents,
        Number.isSafeInteger(row.minimumNights) && row.minimumNights > 0 ? row.minimumNights : null,
      ]
    })
    await wait(950)
  }
  console.log(month, 'validated', Object.keys(months[month]).length, 'apartments')
}
const asOf = stamps.sort()[0]
const values = Object.values(months)
  .flatMap((m) => Object.values(m))
  .flat()
  .filter(Boolean)
assert(values.length)
const data = { asOf, baseGuests: 2, currency: 'EUR', months }
await writeFile('src/data/nightly.json', JSON.stringify(data) + '\n')
console.log(asOf, values.length, 'published nightly base prices')

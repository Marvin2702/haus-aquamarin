import { test } from 'node:test'
import assert from 'node:assert/strict'
import { units, type Slug, type Trip } from '../src/lib/contract'
import { estimate, startingRate, asOf, snapshotCalendar } from '../src/lib/rates'
import { addDays, windowAt } from '../src/server/pricing'

const now = new Date(asOf)
const trip: Trip = {
  arrival: '2026-12-15',
  departure: '2026-12-20',
  adults: 2,
  teens: 0,
  children: 0,
  infants: 0,
  dogs: 1,
  linen: 0,
  towels: 0,
  cot: 0,
  chair: 0,
  reduced: 0,
  exempt: 0,
}
const keys = Object.keys(units) as Slug[]
test('The dated tariff never reports availability or a live booking', async () => {
  const first = windowAt(now).today.slice(0, 7)
  for (const key of keys) {
    const m = await snapshotCalendar(key, first)
    assert.ok(m)
    assert.equal(m.apartment, key)
    assert.equal(m.baseGuests, 2)
    assert.ok(m.days.every((d) => d.availability === 'unknown'))
    assert.ok((startingRate(key, now) ?? 0) > 0)
    assert.equal(await snapshotCalendar(key, '2000-01'), null)
  }
})
test('Changed occupancy and unpriced dates are never extrapolated', () => {
  for (const key of keys) {
    assert.equal(estimate(key, { ...trip, adults: 3 }, now), null)
    assert.equal(estimate(key, { ...trip, adults: 1 }, now), null)
    assert.equal(estimate(key, { ...trip, arrival: '2099-01-02', departure: '2099-01-09' }, now), null)
  }
})
test('An independent sum of the daily rates plus the selected extras matches the preview for each unit', async () => {
  const from = windowAt(now).earliest
  for (const key of keys) {
    let checked = false
    for (let i = 0; i < 366; i++) {
      const arrival = addDays(from, i)
      const r = { ...trip, arrival, departure: addDays(arrival, 5) }
      const quote = estimate(key, r, now)
      if (!quote) continue
      let base = 0
      for (let j = 0; j < 5; j++) {
        const d = addDays(arrival, j)
        const month = await snapshotCalendar(key, d.slice(0, 7))
        const price = month?.days.find((day) => day.date === d)?.priceCents
        assert.ok(price)
        base += price
      }
      assert.equal(quote.base, base)
      assert.equal(quote.stay, base + 4600)
      assert.equal(estimate(key, { ...r, towels: 2, linen: 2 }, now)?.stay, base + 4600 + 4200)
      checked = true
      break
    }
    assert.ok(checked, key)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import type { Trip } from '../src/lib/contract'
import { addDays, calculate, guests, parseTrip, visitorTax, windowAt } from '../src/server/pricing'

const now = new Date('2026-12-09T12:00:00+01:00')
const trip: Trip = {
  arrival: '2026-12-14',
  departure: '2026-12-17',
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

test('A · 09.12.2026 Saphir, 2 Erwachsene, 1 Hund, eigene Wäsche', () => {
  assert.deepEqual(calculate(trip, 33000, now), {
    nights: 3,
    base: 33000,
    short: 8500,
    dogs: 4600,
    linen: 0,
    towels: 0,
    cot: 0,
    chair: 0,
    stay: 46100,
    tax: 2240,
    total: 48340,
    deposit: 0,
    depositDate: '2026-12-09',
    balance: 46100,
    balanceDate: '2026-12-09',
    cancelDate: '2026-11-14',
    cancelBasis: 46100,
    cancelRate: 90,
    cancelCost: 41490,
    version: 'HA-2026-12-12.1',
  })
})

test('B · 1/4/5 Nächte, null/ein/zwei Hunde, Pflichtaufschlag genau einmal', () => {
  for (const [nights, short] of [
    [1, 8500],
    [4, 8500],
    [5, 0],
  ] as const) {
    for (const [dogs, charge] of [
      [0, 0],
      [1, 4600],
      [2, 6900],
    ] as const) {
      const t = { ...trip, dogs, departure: addDays(trip.arrival, nights) }
      const p = calculate(t, nights * 11000, now)
      assert.equal(p.dogs, charge)
      assert.equal(p.short, short)
      assert.equal(p.total, nights * 11000 + charge + short + 2 * (nights + 1) * 280)
    }
  }
})

test('B · Altersgruppen, Extras, Ermäßigungen und Befreiungen', () => {
  const group = parseTrip(
    {
      ...trip,
      teens: 1,
      children: 1,
      infants: 1,
      reduced: 1,
      exempt: 1,
      linen: 4,
      towels: 5,
      cot: 1,
      chair: 1,
    },
    now,
  )
  assert.equal(guests(group), 4)
  const p = calculate(group, 42000, now)
  assert.equal(p.tax, 4 * (280 + 200))
  assert.equal(p.stay, 42000 + 8500 + 4600 + 4800 + 4500 + 500 + 500)
  assert.equal(visitorTax({ ...trip, exempt: 2 }), 0)
})

test('B · Saisonwechsel, Schaltjahreslogik, Jahresgrenzen, Jahreshöchstbeträge und Tariflücken', () => {
  const tax = (arrival: string, departure: string, reduced = 0) =>
    visitorTax({ ...trip, adults: 1, arrival, departure, reduced })
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
  for (const [a, b] of [
    ['2026-01-07', '2026-01-08'],
    ['2026-03-31', '2026-04-01'],
    ['2026-10-31', '2026-11-01'],
    ['2026-12-24', '2026-12-25'],
  ] as const) {
    assert.equal(tax(a, b), 680)
    assert.equal(tax(a, b, 1), 480)
  }
  assert.equal(tax('2026-12-31', '2027-01-01'), 800)
  assert.equal(tax('2026-04-01', '2026-05-01'), 11200)
  assert.equal(tax('2026-04-01', '2026-05-01', 1), 7840)
  assert.equal(tax('2026-10-30', '2027-01-02'), 11200 + 800)
  assert.equal(tax('2026-10-30', '2027-01-02', 1), 7840 + 560)
  assert.equal(tax('2026-12-31', '2027-01-07'), 3200)
  assert.equal(tax('2027-01-07', '2027-01-08'), null)
  assert.equal(tax('2025-12-31', '2026-01-01'), null)
  assert.equal(calculate({ ...trip, departure: '2027-02-05' }, 100000, now).total, null)
})

test('B · 16 Uhr Vortag Berlin inklusive, Winter-/Sommerzeit und lokale Mitternacht', () => {
  for (const [day, offset] of [
    ['2026-12-13', '+01:00'],
    ['2026-03-29', '+02:00'],
    ['2026-10-25', '+01:00'],
    ['2026-07-07', '+02:00'],
  ] as const) {
    const cutoff = Date.parse(day + 'T16:00:00' + offset)
    for (const delta of [-1, 0, 1]) {
      const span = windowAt(new Date(cutoff + delta))
      assert.equal(span.earliest, addDays(day, delta > 0 ? 2 : 1))
    }
  }
  assert.equal(windowAt(new Date('2026-12-31T23:00:00Z')).today, '2027-01-01')
})

test('B · Zahlungsfristen und gestaffelte Stornokosten laut Vorschauannahme', () => {
  for (const [lead, rate] of [
    [50, 0],
    [37, 0],
    [35, 0],
    [31, 0],
    [30, 0],
    [29, 50],
    [15, 50],
    [14, 90],
    [1, 90],
  ] as const) {
    const today = addDays(trip.arrival, -lead)
    const p = calculate(trip, 33001, new Date(today + 'T10:00:00Z'))
    assert.equal(p.cancelRate, rate)
    assert.equal(p.cancelCost, rate === 0 ? 0 : rate === 50 ? 23051 : 41491)
    assert.equal(p.deposit + p.balance, p.stay)
    assert.equal(p.deposit, lead > 30 ? 5000 : 0)
    assert.equal(p.balanceDate, lead > 30 ? '2026-11-14' : today)
    assert.equal(p.depositDate, lead > 37 ? addDays(today, 7) : p.balanceDate)
  }
})

test('Fehlerhafte Daten, Währungseinheiten und clientseitige Preisvorgaben ablehnen', () => {
  for (const patch of [
    { arrival: '2026-12-08' },
    { arrival: '2026-12-17' },
    { departure: '2027-02-29' },
    { departure: '2028-01-01' },
    { arrival: '2026-12-14T00:00:00Z' },
    { adults: 0 },
    { dogs: 3 },
    { reduced: 1, exempt: 2 },
    { linen: 3 },
    { infants: -1 },
    { chair: 2 },
    { towels: 9 },
    { dogs: 0.5 },
    { children: '1' },
    { coupon: 'TEST' },
    { price: 1 },
    { medical: 'x' },
  ])
    assert.throws(() => parseTrip({ ...trip, ...patch }, now), /invalid_trip/)
  for (const base of [Number.NaN, Infinity, -1, 0, 0.1, Number.MAX_SAFE_INTEGER])
    assert.throws(() => calculate(trip, base, now), /invalid_price/)
})

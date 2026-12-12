import test from 'node:test'
import assert from 'node:assert/strict'
import { langs, type Trip } from '../src/lib/contract'
import { policy } from '../src/lib/policy'
import { strings } from '../src/lib/strings'
import { sections } from '../src/data/info'
import { inventoryConfig, search } from '../src/server/inventory'
import { Simulation } from '../src/server/simulation'
import { elements } from '../src/server/smoobu'
import { confirmation } from '../src/server/confirmation'
import {
  VERSION,
  matchesBreakdown,
  addDays,
  calculate,
  guests,
  parseTrip,
  visitorTax,
  windowAt,
} from '../src/server/pricing'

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
    version: 'HA-2026-12-12.2',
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

test('B · Überweisung und Storno nach bestätigter Hausregel', () => {
  for (const [lead, rate] of [
    [50, 0],
    [37, 0],
    [35, 0],
    [31, 0],
    [30, 0],
    [29, 90],
    [15, 90],
    [14, 90],
    [1, 90],
  ] as const) {
    const today = addDays(trip.arrival, -lead)
    const p = calculate(trip, 33001, new Date(today + 'T10:00:00Z'))
    assert.equal(p.cancelRate, rate)
    assert.equal(p.cancelCost, rate === 0 ? 0 : 41491)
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
    { dogs: -1 },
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

test('Die Regelversion gilt für FAQ, Bedingungen und Preisübersicht in allen vier Sprachen', () => {
  assert.equal(VERSION, policy.version)
  assert.equal(policy.approved, true)
  assert.equal(policy.payment.method, 'bank-transfer')
  for (const lang of langs) {
    const t = strings(lang)
    for (const page of ['faq', 'terms'] as const) {
      const content = sections[page].flatMap((section) => section.paragraphs.map((p) => p[lang])).join(' ')
      assert.match(content, /90\s*%/)
      assert.doesNotMatch(content, /50\s*%|undefined|NaN|\$\{/)
      for (const number of [29, 30, 7, 50, 85]) assert.ok(content.includes(String(number)))
      if (page === 'faq') for (const price of [46, 23, 12, 9, 5]) assert.ok(content.includes(String(price)))
    }
    assert.match(t.policy, /90\s*%/)
    assert.match(t.policy, /29/)
    assert.doesNotMatch(t.policy, /50\s*%/)
    assert.match(t.short, /1–4/)
    assert.ok(t.dogFees.includes('{a}') && t.dogFees.includes('{b}'))
  }
})

test('Keine Hausgrenze bei zwei Hunden oder Kleinkindern, nur technische Eingabelänge', () => {
  for (const count of [3, 5, 999]) {
    const group = parseTrip({ ...trip, dogs: count, infants: count }, now)
    const p = calculate(group, 33000, now)
    assert.equal(guests(group), 2)
    assert.equal(p.dogs, 4600 + (count - 1) * 2300)
    assert.equal(p.total, 33000 + 8500 + p.dogs + 2240)
    assert.equal(p.tax, 2240)
  }
  for (const key of ['infants', 'dogs'])
    assert.throws(() => parseTrip({ ...trip, [key]: 1000 }, now), /invalid_trip/)
})

test('Storno ab Tag 29 einschließlich aller Extras und Kurzreise, getrennt von Kurabgabe', () => {
  const full = { ...trip, dogs: 3, linen: 2, towels: 2, cot: 1, chair: 1 }
  const lastFree = calculate(full, 33005, new Date('2026-11-14T22:59:59.999Z'))
  const firstPaid = calculate(full, 33005, new Date('2026-11-14T23:00:00.000Z'))
  assert.equal(lastFree.cancelCost, 0)
  assert.equal(firstPaid.cancelBasis, 33005 + 8500 + 9200 + 2400 + 1800 + 500 + 500)
  assert.equal(firstPaid.cancelCost, 50315)
  assert.equal(firstPaid.tax, 2240)
  assert.equal(firstPaid.cancelCost, calculate({ ...full, exempt: 2 }, 33005, now).cancelCost)
  const alternative = calculate({ ...trip, arrival: '2026-12-27', departure: '2026-12-30' }, 36000, now)
  assert.equal(alternative.total, 52300)
  assert.equal(alternative.cancelCost, 44190)
})

test('Vollständige Einzelpositionen prüfen, keine fehlenden, doppelten oder unbekannten Zuschläge', () => {
  const price = calculate(trip, 33000, now)
  const base = { key: 'base', cents: 33000 }
  const short = { key: 'short', cents: 8500 }
  const dogs = { key: 'dogs', cents: 4600 }
  const tax = { key: 'tax', cents: 2240 }
  const lines = [base, dogs, short, tax]
  assert.equal(matchesBreakdown(price, lines), true)
  assert.equal(matchesBreakdown({ ...price, version: 'old' }, lines), false)
  assert.equal(matchesBreakdown({ ...price, total: 37600 }, lines), false)
  assert.equal(matchesBreakdown({ ...price, tax: null, total: null }, [base, dogs, short]), false)
  for (const wrong of [
    [base, dogs, tax],
    [base, dogs, short, short, tax],
    [base, dogs, short, tax, { key: 'cleaning', cents: 1 }],
    [base, dogs, short, { key: 'tax', cents: '2240' }],
    [{ key: 'base', cents: 41500 }, dogs, tax],
    [base, { key: 'dogs', cents: 2300 }, { key: 'dogs', cents: 2300 }, short, tax],
    null,
  ])
    assert.equal(matchesBreakdown(price, wrong), false)
  assert.equal(matchesBreakdown(calculate({ ...trip, exempt: 2 }, 33000, now), [base, dogs, short]), true)
})

test('Sieben Wohnungen im festen Prüfbestand mit einer identischen Reise, keine doppelte Gebühr', async () => {
  const config = inventoryConfig({ INVENTORY: 'fixture', FIXTURE_NOW: now.toISOString() }, true)
  const group = { ...trip, departure: '2026-12-19' }
  const { results } = await search(group, config)
  const expected = {
    saphir: 55000,
    rubin: 46000,
    opal: 37500,
    tuerkis: 60000,
    topas: 45000,
    bernstein: 34500,
    smaragd: 27500,
  }
  assert.equal(results.length, 7)
  const simulation = new Simulation(config, ':memory:')
  try {
    for (const result of results) {
      const { price, slug } = result
      assert.ok(price)
      assert.equal(price.base, expected[slug])
      assert.equal(price.short, 0)
      assert.equal(price.total, expected[slug] + 4600 + 3360)
      assert.equal(price.stay, price.deposit + price.balance)
      assert.equal(price.cancelCost, Math.round((expected[slug] + 4600) * 0.9))
      const q = await simulation.offer(group, slug)
      assert.deepEqual(q.price, price)
      // Build the adapter's price payload and confirmation locally. Nothing is sent.
      const items = elements(q)
      assert.deepEqual(
        items.map((item) => Math.round(item.amount * 100)),
        [expected[slug], 4600],
      )
      assert.ok(items.every((item) => item.quantity === 1 && item.currencyCode === 'EUR'))
      const bank = { recipient: 'TEST', iban: 'TEST' }
      for (const lang of langs) {
        const { body } = confirmation(q, lang, bank, 'open')
        const amount = (cents: number) =>
          new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(cents / 100)
        for (const cents of [price.base, price.dogs, price.stay, 3360, price.total, price.cancelCost]) {
          assert.ok(body.includes(amount(cents)), lang + ' ' + slug + ' ' + cents)
        }
        assert.ok(body.includes(price.version))
      }
      const booking = await simulation.book(q.token, true)
      assert.equal(booking.status, 'simulated')
      assert.equal(booking.payment, 'unpaid')
    }
  } finally {
    simulation.close()
  }
})

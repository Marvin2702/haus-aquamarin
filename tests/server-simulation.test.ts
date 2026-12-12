import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempDisposableSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { type Trip } from '../src/lib/contract'
import { recordedStay } from '../src/server/fixtures'
import { inventoryConfig, search, type Inventory } from '../src/server/inventory'
import { Simulation } from '../src/server/simulation'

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
const config = inventoryConfig({
  INVENTORY: 'fixture',
  PUBLIC_STAGING: 'true',
  FIXTURE_NOW: '2026-12-09T12:00:00+01:00',
})
const freshDb = (t: TestContext) => {
  mkdirSync('.data', { recursive: true })
  const folder = mkdtempDisposableSync(resolve('.data', 'server-test-'))
  t.after(() => folder.remove())
  return resolve(folder.path, 'simulation.sqlite')
}

test('A · Suche, Angebot und Rücklesen für Saphir, dann Rubin', async () => {
  const s = new Simulation(config, ':memory:')
  try {
    const { results } = await search(trip, config)
    for (const slug of ['saphir', 'rubin']) {
      const q = await s.offer(trip, slug)
      assert.deepEqual(q.trip, trip)
      assert.deepEqual(q.price, results.find((r) => r.slug === slug)?.price)
      assert.equal(q.price.total, slug === 'saphir' ? 48340 : 42940)
      assert.deepEqual(await s.book(q.token, true), { id: q.id, status: 'simulated', payment: 'unpaid' })
    }
  } finally {
    s.close()
  }
})

test('D · Gleicher Token, konkurrierende und überlappende Aufträge, Neustart', async (t) => {
  const path = freshDb(t)
  const s1 = new Simulation(config, path)
  const s2 = new Simulation(config, path)
  try {
    const q1 = await s1.offer(trip, 'saphir')
    const q2 = await s2.offer(trip, 'saphir')
    const overlap = await s2.offer({ ...trip, departure: '2026-12-19' }, 'saphir')
    const [first, repeat, other] = await Promise.all([
      s1.book(q1.token, true),
      s2.book(q1.token, true),
      s2.book(q2.token, true),
    ])
    assert.equal(first.status, 'simulated')
    assert.deepEqual(repeat, first)
    assert.equal(other.status, 'unavailable')
    assert.equal((await s2.book(overlap.token, true)).status, 'unavailable')
    const restarted = new Simulation(config, path)
    try {
      assert.deepEqual(await restarted.book(q1.token, true), first)
    } finally {
      restarted.close()
    }
  } finally {
    s1.close()
    s2.close()
  }
  const db = new DatabaseSync(path, { readOnly: true })
  try {
    assert.equal(db.prepare('SELECT count(*) AS n FROM mock_provider').get()?.n, 1)
    assert.equal(db.prepare('SELECT count(*) AS n FROM locks').get()?.n, 3)
  } finally {
    db.close()
  }
})

test('D · Ablauf vor und während der Anbieterprüfung, abgelaufener Token legt nie erneut an', async () => {
  let ms = 0
  let lag = 0
  const mock: Inventory = {
    ...config,
    source: 'live',
    fetcher: async () => {
      ms += lag
      return Response.json(recordedStay(trip))
    },
  }
  const s = new Simulation(mock, ':memory:', () => ms)
  try {
    const q = await s.offer(trip, 'saphir')
    ms = Date.parse(q.expires)
    assert.equal((await s.book(q.token, true)).status, 'expired')
    const second = await s.offer(trip, 'saphir')
    lag = 15 * 60_000
    assert.equal((await s.book(second.token, true)).status, 'expired')
    lag = 0
    const third = await s.offer(trip, 'saphir')
    assert.equal((await s.book(third.token, true)).status, 'simulated')
    ms += 16 * 60_000
    assert.equal((await s.book(third.token, true)).status, 'simulated')
  } finally {
    s.close()
  }
})

test('D · Neu vergebene Wohnung und geänderter Preis erfordern getrennte Reaktionen', async () => {
  const response = recordedStay(trip)
  const mock: Inventory = { ...config, source: 'live', fetcher: async () => Response.json(response) }
  const s = new Simulation(mock, ':memory:')
  try {
    const first = await s.offer(trip, 'saphir')
    const second = await s.offer(trip, 'rubin')
    response.apartments[0]!.status = 'unavailable'
    assert.equal((await s.book(first.token, true)).status, 'unavailable')
    response.apartments[1]!.baseCents = 28000
    const changed = await s.book(second.token, true)
    assert.equal(changed.status, 'changed')
    assert.notEqual(changed.quote?.token, second.token)
    assert.equal(changed.quote?.price.base, 28000)
    assert.deepEqual(await s.book(second.token, true), changed)
    await assert.rejects(() => s.book(changed.quote!.token, false), /confirmation_required/)
    assert.equal((await s.book(changed.quote!.token, true)).status, 'simulated')
  } finally {
    s.close()
  }
})

test('D · Abbruch nach Versand: keine zweite Anlage, vor Bestätigung Anbieterantwort rücklesen', async (t) => {
  for (const fault of ['lostReply', 'beforeWrite', 'mismatch'] as const) {
    const path = freshDb(t)
    const first = new Simulation(config, path, Date.now, fault)
    const q = await first.offer(trip, 'saphir')
    try {
      assert.equal((await first.book(q.token, true)).status, 'pending')
    } finally {
      first.close()
    }
    const next = new Simulation(config, path)
    try {
      const res = await next.book(q.token, true)
      assert.equal(res.status, fault === 'lostReply' ? 'simulated' : 'pending')
      assert.equal(res.payment, 'unpaid')
      const state = (await next.search(trip)).results.find((item) => item.slug === 'saphir')
      assert.equal(state?.status, fault === 'lostReply' ? 'occupied' : 'request')
      await assert.rejects(() => next.offer(trip, 'saphir'), /unavailable/)
    } finally {
      next.close()
    }
    const db = new DatabaseSync(path, { readOnly: true })
    try {
      assert.equal(
        db.prepare('SELECT count(*) AS n FROM mock_provider').get()?.n,
        fault === 'beforeWrite' ? 0 : 1,
      )
    } finally {
      db.close()
    }
  }
})

test('D · Verbindungsfehler beim Live-Recheck lässt kein Ersatzangebot aus Testdaten zu', async () => {
  let up = true
  const mock: Inventory = {
    ...config,
    source: 'live',
    fetcher: async () => {
      if (!up) throw Error('offline')
      return Response.json(recordedStay(trip))
    },
  }
  const s = new Simulation(mock, ':memory:')
  try {
    const q = await s.offer(trip, 'saphir')
    up = false
    await assert.rejects(() => s.book(q.token, true))
    up = true
    assert.equal((await s.book(q.token, true)).status, 'simulated')
  } finally {
    s.close()
  }
})

test('D · Geänderte Fälligkeiten und Stichtag nach Ausstellung', async () => {
  let time = config.now()
  const s = new Simulation({ ...config, now: () => time }, ':memory:')
  try {
    const q = await s.offer(trip, 'saphir')
    time = new Date('2026-12-13T16:00:00+01:00')
    const changed = await s.book(q.token, true)
    assert.equal(changed.status, 'changed')
    time = new Date('2026-12-13T16:00:00.001+01:00')
    assert.equal((await s.book(changed.quote!.token, true)).status, 'unavailable')
  } finally {
    s.close()
  }
})

test('Simulation im öffentlichen Betrieb blockiert', () => {
  assert.throws(() => new Simulation({ ...config, preview: false }, ':memory:'), /simulation_disabled/)
})

test('D · Belegung nur in derselben Prüfdatenbank und im expliziten Prüfbetrieb', async (t) => {
  const path = freshDb(t)
  const s = new Simulation(config, path)
  const preexisting = await s.offer(trip, 'saphir')
  const selected = await s.offer(trip, 'saphir')
  try {
    assert.equal((await s.book(selected.token, true)).status, 'simulated')
  } finally {
    s.close()
  }
  const replay = new Simulation({ ...config, now: () => new Date('2026-12-10T12:00:00+01:00') }, path)
  try {
    const changedGroup = { ...trip, adults: 3 }
    const extended = { ...trip, departure: '2026-12-18' }
    for (const dates of [trip, changedGroup, extended]) {
      const data = await replay.search(dates)
      assert.deepEqual(
        data.results.find((r) => r.slug === 'saphir'),
        { slug: 'saphir', status: 'occupied' },
      )
      assert.equal(data.results[0]?.slug, 'rubin')
      await assert.rejects(() => replay.offer(dates, 'saphir'), /unavailable/)
    }
    // Both the payment deadline and the inventory changed. No replacement for occupied nights.
    assert.equal((await replay.book(preexisting.token, true)).status, 'unavailable')
    assert.equal((await replay.book(selected.token, true)).status, 'simulated')
    assert.equal((await replay.offer(trip, 'rubin')).price.total, 42940)
    const calendar = await replay.calendar('2026-12')
    for (const i of [13, 14, 15]) {
      assert.equal(calendar.days[i]?.availability, 'unavailable')
      assert.equal(calendar.days[i]?.priceCents, null)
    }
    assert.equal(calendar.days[12]?.availability, 'available')
    assert.equal(calendar.days[16]?.availability, 'available')
  } finally {
    replay.close()
  }

  const clean = new Simulation(config, freshDb(t))
  try {
    assert.equal((await clean.offer(trip, 'saphir')).price.total, 48340)
  } finally {
    clean.close()
  }
  for (const offline of [false, true]) {
    const live = new Simulation(
      {
        ...config,
        source: 'live',
        fetcher: async () => {
          if (offline) throw Error('offline')
          return Response.json(recordedStay(trip))
        },
      },
      path,
    )
    try {
      const result = await live.search(trip)
      assert.equal(result.source, offline ? 'fixture' : 'live')
      assert.equal(result.results.find((r) => r.slug === 'saphir')?.status, 'available')
      assert.equal((await live.offer(trip, 'saphir')).price.total, 48340)
    } finally {
      live.close()
    }
  }
})

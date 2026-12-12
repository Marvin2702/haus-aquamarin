import test from 'node:test'
import assert from 'node:assert/strict'
import type { APIRoute } from 'astro'
import { type Search, type Trip, type Quote, type Booking } from '../src/lib/contract'
import { recordedStay, recordedCalendar } from '../src/server/fixtures'
import { calendar, inventoryConfig, normalize, search } from '../src/server/inventory'
import { GET as month } from '../src/pages/api/calendar'
import { POST as find } from '../src/pages/api/search'
import { POST as offer } from '../src/pages/api/quote'
import { POST as book } from '../src/pages/api/booking'
import { mkdtempDisposableSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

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
const march = { ...trip, arrival: '2027-03-15', departure: '2027-03-18', dogs: 0 }
const fixtureEnv = { INVENTORY: 'fixture', PUBLIC_STAGING: 'true', FIXTURE_NOW: '2026-12-09T12:00:00+01:00' }
const fixture = inventoryConfig(fixtureEnv)

test('IONOS dailyBase uses the verified two-person mapping only for the matching unit', async () => {
  const { baseGuests, ...snapshot } = recordedCalendar('2027-03')
  assert.equal(baseGuests, 2)
  const live = { ...fixture, source: 'live' as const }
  const read = (patch: Record<string, unknown>) =>
    calendar('2027-03', {
      ...live,
      fetcher: async () =>
        Response.json({
          ...snapshot,
          expiresAt: new Date(Date.now() + 300000).toISOString(),
          ...patch,
        }),
    })
  const data = await read({ priceBasis: 'dailyBase' })
  assert.equal(data.baseGuests, 2)
  assert.equal(
    data.days.slice(14, 19).reduce((sum, d) => sum + d.priceCents!, 0),
    60000,
  )
  for (const patch of [
    {},
    { priceBasis: 'dailyBase', baseGuests: 1 },
    { priceBasis: 'other' },
    { priceBasis: 'dailyBase', apartment: 'opal' },
  ])
    await assert.rejects(() => read(patch), /invalid_provider_data/)
})

test('C · Sieben Einschränkungen pro Wohnung mit aktuellen Kalendernachweisen', async () => {
  const data = recordedStay(march)
  assert.ok(data.apartments.length === 7 && data.apartments.every((row) => row.status === 'restriction'))
  const short = await search(march, fixture)
  assert.deepEqual(
    short.results.map((row) => [row.slug, row.status, row.minimum]),
    ['saphir', 'rubin', 'opal', 'tuerkis', 'topas', 'bernstein', 'smaragd'].map((slug) => [
      slug,
      'minimum',
      slug === 'tuerkis' ? 4 : 5,
    ]),
  )
  assert.deepEqual(
    short.results.find((row) => row.slug === 'saphir'),
    { slug: 'saphir', status: 'minimum', minimum: 5 },
  )
  const longer = await search({ ...march, departure: '2027-03-20' }, fixture)
  assert.equal(longer.results.filter((row) => row.status === 'available').length, 7)
  assert.deepEqual(
    longer.results.map((row) => row.price?.base),
    [60000, 46000, 37500, 60000, 45000, 34500, 34500],
  )
  assert.ok(longer.results.every((row) => row.price?.tax === null && row.price.total === null))
  const cal = await calendar('2027-03', fixture)
  assert.equal(cal.days.length, 31)
  assert.deepEqual(cal.days[14], {
    date: '2027-03-15',
    availability: 'available',
    minimumNights: 5,
    priceCents: 12000,
  })
})

test('C · Tägliche Mindestdauer erfordert echte, aktuelle Kalenderbestätigung', async () => {
  const raw = recordedCalendar('2027-03')
  const live = {
    ...fixture,
    source: 'live' as const,
    fetcher: async (target: Parameters<typeof fetch>[0]) =>
      Response.json(
        String(target).includes('/calendar')
          ? { ...raw, expiresAt: '2000-01-01T00:00:00Z' }
          : recordedStay(march),
      ),
  }
  await assert.rejects(() => calendar('2027-03', live), /expired_calendar/)
  const results = await search(march, live)
  assert.ok(results.results.every((r) => r.status === 'restriction'))
  for (const patch of [
    { baseGuests: 1 },
    { apartment: 'rubin' },
    { days: raw.days.slice(0, 29) },
    { currency: 'USD' },
  ]) {
    const fetcher = async () => Response.json({ ...raw, expiresAt: '2100-01-01T00:00:00Z', ...patch })
    await assert.rejects(() => calendar('2027-03', { ...live, fetcher }), /invalid_provider_data/)
  }
})

test('A · Eingeschränkte und unpassende Wohnungen richtig einordnen, keine Kleinkinder als Schlafplätze senden', async () => {
  const group = { ...trip, children: 1, infants: 1, reduced: 1 }
  const live = {
    ...fixture,
    source: 'live' as const,
    fetcher: async (...[url, options]: Parameters<typeof fetch>) => {
      assert.equal(
        String(url),
        'https://api.nordsee-buesum-fewo.de/availability?arrival=2026-12-14&departure=2026-12-17&guests=3',
      )
      assert.equal(options?.method, 'GET')
      assert.equal(options?.headers, undefined)
      return Response.json(recordedStay(group))
    },
  }
  const data = await search(group, live)
  assert.equal(data.source, 'live')
  assert.deepEqual(
    data.results.filter((r) => r.status === 'capacity').map((r) => r.slug),
    ['bernstein', 'smaragd'],
  )
  assert.equal(data.results[0]?.price?.base, 37500)
  const over = await search({ ...group, adults: 5 }, live)
  assert.ok(over.results.every((r) => r.status === 'capacity'))
  const late = await search({ ...trip, arrival: '2026-12-09' }, live)
  assert.ok(late.results.every((r) => r.status === 'late'))
})

test('B · Fünfte Nacht im aufgezeichneten Vergleich pro Wohnung', async () => {
  const four = (await search({ ...trip, departure: '2026-12-18' }, fixture)).results
  const five = (await search({ ...trip, departure: '2026-12-19' }, fixture)).results
  const diff = (id: string) =>
    five.find((r) => r.slug === id)!.price!.total! - four.find((r) => r.slug === id)!.price!.total!
  assert.equal(diff('smaragd'), -2440)
  assert.equal(diff('saphir'), 3060)
})

test('D · Keine Treffer, Ausweichtermin, nur Türkis', async () => {
  const none = await search({ ...trip, arrival: '2026-12-29', departure: '2027-01-01' }, fixture)
  assert.equal(none.results.filter((r) => r.status === 'occupied').length, 3)
  assert.equal(none.results.filter((r) => r.status === 'restriction').length, 3)
  assert.deepEqual(
    none.results.find((r) => r.slug === 'rubin'),
    { slug: 'rubin', status: 'minimum', minimum: 4 },
  )
  const alternative = await search({ ...trip, arrival: '2026-12-27', departure: '2026-12-30' }, fixture)
  assert.deepEqual(
    alternative.results.filter((r) => r.status === 'available').map((r) => r.slug),
    ['tuerkis'],
  )
  assert.equal(alternative.results[0]?.price?.total, 52300)
})

test('Fehler in Einzelpreisen isolieren, falsche Reise insgesamt abweisen', () => {
  const raw = recordedStay(trip)
  for (const travel of [{ arrival: '2026-12-15' }, { departure: '2026-12-19' }, { guests: 3 }])
    assert.throws(
      () => normalize({ ...raw, travel: { ...raw.travel, ...travel } }, trip, fixture.now()),
      /invalid_provider_data/,
    )
  for (const patch of [
    { currency: 'USD' },
    { baseCents: NaN },
    { baseCents: 100.1 },
    { status: 'price_unknown' },
    { status: 'minimum_stay', minimumNights: 3 },
    { status: 'weird' },
    { id: 'unknown' },
  ]) {
    const apartments = [{ ...raw.apartments[0], ...patch }, ...raw.apartments.slice(1)]
    const results = normalize({ ...raw, apartments }, trip, fixture.now())
    assert.equal(results[0]?.status, 'error')
    assert.equal(results[1]?.status, 'available')
  }
  const duplicate = normalize(
    { ...raw, apartments: [...raw.apartments, raw.apartments[0]] },
    trip,
    fixture.now(),
  )
  assert.equal(duplicate[0]?.status, 'error')
  const unavailable = normalize(
    {
      ...raw,
      apartments: [...raw.apartments.slice(1), { id: 'saphir', status: 'minimum_stay', minimumNights: 5 }],
    },
    trip,
    fixture.now(),
  )
  assert.deepEqual(unavailable[0], { slug: 'saphir', status: 'minimum', minimum: 5 })
})

test('Netzausfall nur für aufgezeichnete Reisen in der Vorschau auffangen, Quelle bei Recheck fixieren', async () => {
  const offline = {
    ...fixture,
    source: 'live' as const,
    fetcher: async () => {
      throw Error('offline')
    },
  }
  assert.equal((await search(trip, offline)).source, 'fixture')
  await assert.rejects(() => search({ ...trip, arrival: '2026-12-15' }, offline), /no_fixture/)
  await assert.rejects(() => search(trip, { ...offline, preview: false }))
  await assert.rejects(() => search(trip, offline, 'live'))
  await assert.rejects(
    () => search(trip, { ...offline, fetcher: async () => new Response(null, { status: 429 }) }),
    /provider_error/,
  )
  await assert.rejects(
    () => search(trip, { ...offline, fetcher: async () => Response.json({}) }),
    /invalid_provider_data/,
  )
  await assert.rejects(
    () => search(trip, { ...offline, availability: 'https://example.org/availability' }),
    /invalid_endpoint/,
  )
  assert.equal(inventoryConfig(fixtureEnv, false).source, 'live')
})

const origin = 'http://localhost:4321'
async function call(route: APIRoute, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const request = new Request(origin + '/api/' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { origin, 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
  return await route({ request } as Parameters<APIRoute>[0])
}

test('Astro-Routen · Suche, Kalender, Angebot, Simulation, Validierung und öffentliche Sperre', async (t) => {
  const original = process.env
  mkdirSync('.data', { recursive: true })
  const directory = mkdtempDisposableSync(resolve('.data', 'server-test-'))
  t.after(() => directory.remove())
  process.env = {
    ...original,
    ...fixtureEnv,
    BOOKING_ORIGIN: origin,
    SIMULATION_DB: resolve(directory.path, 'simulation.sqlite'),
  }
  try {
    const found = await call(find, 'search', { trip })
    assert.equal(found.status, 200)
    assert.match(found.headers.get('cache-control')!, /no-store/)
    const data: Search = await found.json()
    const result = await call(offer, 'quote', { trip, slug: 'saphir' })
    assert.equal(result.status, 200)
    const q: Quote = await result.json()
    assert.deepEqual(q.price, data.results[0]?.price)
    assert.equal(q.price.total, 48340)
    assert.equal((await call(book, 'booking', { token: q.token, accepted: false })).status, 400)
    assert.equal((await call(book, 'booking', { token: q.token, accepted: true, price: 1 })).status, 400)
    const body = { token: q.token, accepted: true }
    const done: Booking = await (await call(book, 'booking', body)).json()
    assert.deepEqual(done, { id: q.id, status: 'simulated', payment: 'unpaid' })
    assert.deepEqual(await (await call(book, 'booking', body)).json(), done)
    const after: Search = await (await call(find, 'search', { trip })).json()
    assert.deepEqual(
      after.results.find((r) => r.slug === 'saphir'),
      { slug: 'saphir', status: 'occupied' },
    )
    assert.equal((await call(offer, 'quote', { trip, slug: 'saphir' })).status, 409)
    assert.equal((await call(offer, 'quote', { trip, slug: 'rubin' })).status, 200)
    const december = await (await call(month, 'calendar?apartment=saphir&month=2026-12')).json()
    assert.equal(december.days[13].availability, 'unavailable')
    assert.equal(december.days[16].availability, 'available')
    assert.equal((await call(month, 'calendar?apartment=saphir&month=2027-03')).status, 200)
    for (const apartment of ['saphir', 'rubin', 'opal', 'tuerkis', 'topas', 'bernstein', 'smaragd']) {
      const resp = await call(month, 'calendar?apartment=' + apartment + '&month=2027-03')
      assert.equal(resp.status, 200)
      assert.equal((await resp.json()).apartment, apartment)
    }
    for (const slug of ['other', 'constructor', '__proto__', ''])
      assert.equal((await call(month, 'calendar?apartment=' + slug + '&month=2027-03')).status, 400)
    assert.equal((await call(month, 'calendar?apartment=saphir&month=2027-03&month=2027-04')).status, 400)
    assert.equal((await call(offer, 'quote', { trip, slug: 'opal' })).status, 409)
    assert.equal((await call(offer, 'quote', { trip, slug: 'constructor' })).status, 400)
    assert.equal((await call(find, 'search', { trip }, { origin: 'https://example.org' })).status, 403)
    assert.equal((await call(find, 'search', { trip }, { 'content-type': 'text/plain' })).status, 415)
    assert.equal((await call(find, 'search', { trip: 'a'.repeat(4097) })).status, 413)
    assert.equal((await call(find, 'search?email=private', { trip })).status, 400)
    process.env.PUBLIC_STAGING = 'false'
    assert.equal((await call(offer, 'quote', { trip, slug: 'saphir' })).status, 403)
    assert.equal((await call(book, 'booking', body)).status, 403)
  } finally {
    process.env = original
  }
})

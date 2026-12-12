import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempDisposableSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHmac, randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { Smoobu, signature, sha, apiKeys, cents } from '../src/server/smoobu'
import { Direct, settings } from '../src/server/direct'
import { inventoryConfig } from '../src/server/inventory'
import { recordedStay } from '../src/server/fixtures'
import { type Trip, units, langs } from '../src/lib/contract'
import { VERSION } from '../src/server/pricing'
import { Metrics } from '../src/server/metrics'
import { confirmation } from '../src/server/confirmation'
import { isIban } from '../src/server/guest'
import { reviews } from '../src/server/reviews'
const keys = { key: 'isolated', secret: 'unit-test', customer: 123 }
const guest = {
  firstName: 'Test',
  lastName: 'Test',
  street: 'Test 1',
  email: 'guest@example.invalid',
  postalCode: '00000',
  country: 'DE',
  phone: '00000000',
  location: 'Test',
  language: 'de',
  arrivalTime: '16:00',
}
const bank = { recipient: 'Test only', iban: 'DE89370400440532013000' }
const trip: Trip = {
  arrival: '2026-12-14',
  departure: '2026-12-17',
  adults: 2,
  teens: 0,
  infants: 0,
  children: 0,
  dogs: 1,
  linen: 0,
  towels: 0,
  cot: 0,
  chair: 0,
  reduced: 0,
  exempt: 0,
}
const time = Date.parse('2026-12-09T12:00:00+01:00')
const credentials = { SMOOBU_API_KEY: keys.key, SMOOBU_API_SECRET: keys.secret, SMOOBU_CUSTOMER_ID: '123' }
const prices: Record<number, number> = { 133655: 330, 133683: 276 }
const unitsList = Object.values(units).map(({ id, name }) => ({ id, name }))
async function system() {
  mkdirSync('.work', { recursive: true })
  const folder = mkdtempDisposableSync(resolve('.work', 'direct-'))
  const filename = resolve(folder.path, 'orders.sqlite')
  const metricsFile = resolve(folder.path, 'events.sqlite')
  const events = {
    time,
    write: 0,
    reservations: [] as Record<string, any>[],
    mail: [] as Record<string, any>[],
    lose: false,
    noAnswer: false,
    unreadable: false,
    failMail: false,
    charge: 0,
    fee: 85,
    badPrice: false,
    tooLate: false,
    delay: 0,
    failure: null as unknown,
    failureStatus: 400,
    gets: 0,
    created: undefined as (() => Promise<void>) | undefined,
  }
  const fake: typeof fetch = async (raw, init) => {
    const u = new URL(String(raw))
    assert.equal(u.origin, 'https://login.smoobu.com')
    const h = new Headers(init?.headers)
    assert.equal(h.get('x-api-key'), keys.key)
    assert.equal(init?.redirect, 'error')
    const data = init?.body ? JSON.parse(String(init.body)) : {}
    const ok = (x: unknown) => Response.json(x)
    if (init?.method === 'GET') events.gets++
    switch (u.pathname) {
      case '/api/me':
        return ok({ id: 123 })
      case '/api/apartments':
        return ok({ apartments: unitsList })
      case '/api/addons':
        return ok({
          addons: [
            {
              id: 7,
              optional: true,
              amount: events.fee,
              usePercentage: false,
              apartments: [],
              calculationType: 0,
            },
          ],
        })
      case '/booking/checkApartmentAvailability': {
        const id = data.apartments[0]
        const base =
          data.departureDate === '2026-12-19'
            ? [550, 460, 375, 600, 450, 345, 275][Object.values(units).findIndex((u) => u.id === id)]
            : prices[id]
        if (events.tooLate) events.time += 1000000
        events.time += events.delay
        return ok({
          availableApartments: [id],
          prices: { [id]: { price: base + events.charge + Number(events.badPrice), currency: 'EUR' } },
          errorMessages: {},
        })
      }
      case '/api/reservations':
        if (init?.method === 'POST') {
          events.write++
          if (events.failure) return Response.json(events.failure, { status: events.failureStatus })
          if (events.noAnswer) throw Error('unknown')
          const id = 800 + events.write
          events.reservations.push({
            id,
            type: 'reservation',
            'is-blocked-booking': false,
            notice: data.notice,
            apartment: { id: data.apartmentId },
            channel: { id: 1234, channel_id: data.channelId },
            adults: data.adults,
            children: data.children,
            arrival: data.arrivalDate,
            departure: data.departureDate,
            email: data.email,
            price: data.price,
            prepayment: data.prepayment,
            priceElements: data.priceElements,
            'price-paid': 'No',
            'prepayment-paid': 'No',
          })
          await events.created?.()
          if (events.lose) throw Error('connection dropped after create')
          return ok({ id })
        }
        if (events.unreadable) throw Error('unavailable')
        const bookings = events.reservations.filter(
          (b) => b.apartment.id === Number(u.searchParams.get('apartmentId')),
        )
        return ok({ bookings, page_count: 1, total_items: bookings.length })
      default: {
        if (events.unreadable) throw Error()
        const row = events.reservations.find((r) => u.pathname.startsWith('/api/reservations/' + r.id))
        if (!row) throw Error('unrecognized route')
        if (u.pathname.endsWith('/messages/send-message-to-guest')) {
          events.mail.push(data)
          if (events.failMail) throw Error('unknown delivery')
          return Response.json({ status: 201 }, { status: 201 })
        }
        assert.equal(u.searchParams.get('includePriceElements'), 'true')
        return ok(row)
      }
    }
  }
  const provider = new Smoobu(keys, fake, true)
  const inv = {
    ...inventoryConfig({ PUBLIC_STAGING: 'false' }),
    now: () => new Date(events.time),
    fetcher: async (raw: Parameters<typeof fetch>[0]) => {
      const args = new URL(String(raw)).searchParams
      const data = recordedStay({ ...trip, arrival: args.get('arrival')!, departure: args.get('departure')! })
      for (const r of data.apartments) if (r.baseCents) r.baseCents += events.charge * 100
      return Response.json(data)
    },
  }
  const pin = {
    account: (await provider.audit()).account,
    unit: 'eur' as const,
    channel: 13,
    readChannel: 1234,
  }
  const start = (readOnly = false) =>
    new Direct(
      inv,
      readOnly ? new Smoobu(keys, fake, false) : provider,
      { filename, metricsFile, pin, bank },
      () => events.time,
    )
  const db = start()
  return { events, filename, metricsFile, db, start, pin, provider, folder }
}
const accept = (token: string) => ({ token, guest, accepted: true, version: VERSION })
test('Signed requests use the exact body, ordered RFC3986 query and separate credentials', () => {
  const body = '{"x":1}',
    ts = '2026-12-09T12:00:00Z',
    nonce = randomUUID()
  const signed = signature(keys, 'POST', '/example', { z: 'ü !', 'a[]': '4' }, body, ts, nonce)
  assert.equal(signed.query, 'a%5B%5D=4&z=%C3%BC%20%21')
  assert.equal(
    signed.headers['X-Signature'],
    createHmac('sha256', 'unit-test')
      .update(['POST', '/example', signed.query, ts, nonce, sha(body), 'isolated'].join('\n'))
      .digest('base64'),
  )
  assert.deepEqual(apiKeys(credentials), keys)
  assert.throws(() => apiKeys({}))
  assert.throws(() => settings({ ...credentials }, true))
  assert(isIban(bank.iban))
  assert(!isIban(bank.iban.slice(0, -1) + '1'))
  assert.throws(() => cents(10.435))
})
test('Unconfigured checkout is closed, no guest data are sent on malformed input or incomplete prices', async (t) => {
  const { db, folder, events, pin } = await system()
  t.after(() => {
    db.close()
    folder.remove()
  })
  const q = await db.offer(trip, 'saphir')
  const offline = new Smoobu(keys, async () => assert.fail('read-only client sent a request'))
  await assert.rejects(offline.create(q, { ...guest, language: 'de' }, pin))
  await assert.rejects(offline.confirm(1, 'x', 'y'))
  await assert.rejects(
    db.offer({ ...trip, arrival: '2027-03-15', departure: '2027-03-20' }, 'saphir'),
    /incomplete_price/,
  )
  await assert.rejects(db.submit({ ...accept(q.token), guest: { ...guest, card: 'x' } }))
  await assert.rejects(db.submit({ ...accept(q.token), accepted: false }))
  await assert.rejects(db.submit({ ...accept(q.token), version: 'previous' }))
  events.badPrice = true
  await assert.rejects(db.submit(accept(q.token)), /price_mismatch/)
  events.badPrice = false
  events.fee++
  await assert.rejects(db.submit(accept(q.token)), /configuration_changed/)
  assert.equal(events.write, 0)
})
test('Saphir, Rubin and all other units match each price element, calendar, invoice and confirmation once', async (t) => {
  const { events, db, folder, metricsFile, filename } = await system()
  t.after(() => {
    folder.remove()
  })
  const session = randomUUID(),
    metrics = new Metrics(false, metricsFile, () => new Date(time))
  metrics.event(session, 'session')
  for (const [index, unit] of Object.entries(units).entries()) {
    const q = await db.offer({ ...trip, departure: '2026-12-19' }, unit[0])
    const [one, two] = await Promise.all([
      db.submit({ ...accept(q.token), session }),
      db.submit({ ...accept(q.token), session }),
    ])
    assert([one.status, two.status].includes('confirmed'))
    assert.equal(db.status(q.token).payment, 'open')
    assert.equal(events.reservations[index].price * 100, q.price.stay)
    assert.equal(events.mail.length, index + 1)
    assert.equal(events.mail[index].messageBody.includes('HA-' + q.id), true)
    for (const l of langs) {
      const msg = confirmation(q, l, bank, 'open')
      assert.ok(
        msg.body.includes(q.price.version) && msg.body.includes(bank.iban) && msg.body.includes('HA-' + q.id),
      )
    }
    await db.reconcile(q.id, true)
    assert.equal(events.mail.length, index + 1)
  }
  assert.equal(events.write, 7)
  assert.equal(metrics.report(true).confirmedDirect, 7)
  assert.equal(metrics.report(true).convertedSessions, 1)
  metrics.close()
  db.close()
  const bytes = readFileSync(filename)
  assert(!bytes.includes(guest.email))
  assert(!bytes.includes(session))
})
test('Delayed or lost provider response, competing operations and restart never create a second reservation', async (t) => {
  const { events, db, start, folder } = await system()
  t.after(() => folder.remove())
  events.lose = events.unreadable = true
  const a = await db.offer(trip, 'saphir'),
    b = await db.offer(trip, 'saphir')
  assert.equal(a.price.total, 48340)
  assert.equal((await db.submit(accept(a.token))).status, 'pending')
  assert.equal((await db.submit(accept(b.token))).status, 'unavailable')
  db.close()
  const next = start()
  events.unreadable = false
  events.failMail = true
  assert.equal((await next.reconcile(a.id, true)).status, 'confirmed')
  assert.equal((await next.submit(accept(a.token))).notification, 'unclear')
  await next.reconcile(a.id, true)
  assert.equal(events.write, 1)
  assert.equal(events.mail.length, 1)
  const row = events.reservations[0]
  row['price-paid'] = 'Yes'
  assert.equal((await next.reconcile(a.id)).payment, 'paid')
  row.type = 'cancellation'
  assert.equal((await next.reconcile(a.id)).status, 'cancelled')
  assert.equal(next.list()[0].refund, 'check')
  next.close()
})
test('Price changes require a new confirmation. Expired offers and conflicting external reservations stay blocked', async (t) => {
  const { events, db, folder } = await system()
  t.after(() => {
    db.close()
    folder.remove()
  })
  const a = await db.offer(trip, 'rubin')
  assert.equal(a.price.total, 42940)
  events.charge = 1
  const b = await db.submit(accept(a.token))
  assert.equal(b.status, 'changed')
  assert.equal(b.quote?.price.total, 43040)
  assert.equal(events.write, 0)
  events.tooLate = true
  assert.equal((await db.submit(accept(b.quote!.token))).status, 'expired')
  events.tooLate = false
  const other = await db.offer(trip, 'rubin')
  events.reservations.push({
    id: 199,
    notice: 'external',
    type: 'reservation',
    apartment: { id: units.rubin.id },
    arrival: trip.arrival,
    departure: trip.departure,
  })
  assert.equal((await db.submit(accept(other.token))).status, 'pending')
  assert.equal(events.mail.length, 0)
})
test('No reply before commit and mismatched totals never trigger a confirmation', async (t) => {
  const { events, db, folder } = await system()
  t.after(() => {
    db.close()
    folder.remove()
  })
  const q = await db.offer(trip, 'saphir')
  events.noAnswer = true
  assert.equal((await db.submit(accept(q.token))).status, 'pending')
  assert.equal((await db.submit(accept(q.token))).status, 'pending')
  assert.equal(events.write, 1)
  events.noAnswer = false
  events.unreadable = true
  const second = await db.offer(trip, 'rubin')
  await db.submit(accept(second.token))
  events.unreadable = false
  events.reservations[0].priceElements[0].amount++
  assert.equal((await db.reconcile(second.id, true)).status, 'review')
  assert.equal(events.mail.length, 0)
})
test('Google reviews require activation, the correct property and safe attribution, with no key in URL', async () => {
  const env = {
    GOOGLE_REVIEWS_ENABLED: 'true',
    PUBLIC_GOOGLE_REVIEWS: 'true',
    GOOGLE_PLACE_ID: 'exampletestingid',
    GOOGLE_PLACES_KEY: 'private-test',
  }
  const response = {
    id: env.GOOGLE_PLACE_ID,
    displayName: { text: 'Haus Aquamarin' },
    formattedAddress: 'Große Tiefe 31, 25761 Büsum',
    rating: 5,
    userRatingCount: 1,
    googleMapsUri: 'https://maps.google.com/test',
    reviews: [
      {
        text: { text: 'Test' },
        authorAttribution: {
          displayName: 'Test',
          photoUri: 'https://lh3.googleusercontent.com/image',
          uri: 'https://www.google.com/maps/author',
        },
        rating: 5,
        relativePublishTimeDescription: 'heute',
        googleMapsUri: 'https://www.google.com/maps/review',
      },
    ],
  }
  const fake: typeof fetch = async (url, options) => {
    assert(!String(url).includes(env.GOOGLE_PLACES_KEY))
    assert.equal(new Headers(options?.headers).get('x-goog-api-key'), env.GOOGLE_PLACES_KEY)
    return Response.json(response)
  }
  await assert.rejects(reviews('de', {}, fake))
  assert.equal((await reviews('de', env, fake)).list[0].text, 'Test')
  response.reviews[0].authorAttribution.photoUri = 'https://invalid.example/photo'
  await assert.rejects(reviews('de', env, fake))
})

test('Midnight transition while verifying the provider requires a new active confirmation', async (t) => {
  const { db, events, folder } = await system()
  t.after(() => {
    db.close()
    folder.remove()
  })
  events.time = Date.parse('2026-11-14T23:59:58+01:00')
  const q = await db.offer(trip, 'saphir')
  assert.equal(q.price.cancelRate, 0)
  events.delay = 4000
  const result = await db.submit(accept(q.token))
  assert.equal(result.status, 'changed')
  assert.equal(result.quote?.price.cancelCost, 41490)
  assert.equal(events.write, 0)
})
test('Read-back outage or wrong cancellation keeps local nights reserved and suppresses duplicate mail', async (t) => {
  const { db, events, folder } = await system()
  t.after(() => {
    db.close()
    folder.remove()
  })
  const q = await db.offer(trip, 'saphir')
  await db.submit(accept(q.token))
  events.unreadable = true
  assert.equal((await db.reconcile(q.id)).status, 'pending')
  assert.equal(db.status(q.token).status, 'pending')
  assert.equal(db.status(q.token).payment, 'unknown')
  assert.equal(db.status(q.token).quote, undefined)
  assert.equal(db.list()[0].check_failed, 1)
  assert.equal(db.list()[0].state, 'confirmed')
  events.unreadable = false
  const row = events.reservations[0]
  row.type = 'cancellation'
  row.channel.id = 9987
  assert.equal((await db.reconcile(q.id)).status, 'review')
  await assert.rejects(db.offer(trip, 'saphir'), /unavailable/)
  assert.equal(events.mail.length, 1)
  row.channel.id = 1234
  await db.reconcile(q.id)
  assert.equal(db.status(q.token).status, 'cancelled')
  await db.offer(trip, 'saphir')
})
test('Guest refresh coalesces lookups and follows payments and cancellation without writes', async (t) => {
  const { db, start, events, filename, folder } = await system()
  const guestStatus = start(true),
    other = start(true)
  t.after(() => {
    db.close()
    guestStatus.close()
    other.close()
    folder.remove()
  })
  events.time = Date.parse('2026-11-01T10:00:00+01:00')
  const q = await db.offer(trip, 'saphir')
  const initial = events.gets
  assert.equal((await guestStatus.refresh(q.token)).status, 'offered')
  await assert.rejects(guestStatus.refresh('bad'), /invalid_token/)
  assert.equal(events.gets, initial)
  events.lose = events.unreadable = true
  assert.equal((await db.submit(accept(q.token))).status, 'pending')
  events.unreadable = false
  const row = events.reservations[0]
  assert.equal(row.prepayment, 50)
  row['prepayment-paid'] = 'Yes'
  const reads = events.gets
  const results = await Promise.all([guestStatus.refresh(q.token), other.refresh(q.token)])
  assert.deepEqual(
    results.map((r) => [r.status, r.payment]),
    [
      ['confirmed', 'partial'],
      ['confirmed', 'partial'],
    ],
  )
  assert.equal(events.gets - reads, 2)
  assert.equal(db.list()[0].check_failed, 0)
  assert.equal(db.list()[0].checked, events.time)
  assert.equal(db.list()[0].notification, 'none')
  // A concurrent server process holds a read lease. A crash must not block a later check.
  const worker = new DatabaseSync(filename)
  try {
    worker.prepare('UPDATE provider_checks SET busy_until=? WHERE operation=?').run(events.time + 60000, q.id)
  } finally {
    worker.close()
  }
  assert.equal((await other.refresh(q.token)).status, 'pending')
  assert.equal(events.gets - reads, 2)
  assert.equal(db.status(q.token).payment, 'partial')
  events.time += 60001
  row['price-paid'] = 'Yes'
  assert.equal((await guestStatus.refresh(q.token)).payment, 'paid')
  events.unreadable = true
  const failure = await guestStatus.refresh(q.token)
  assert.equal(failure.status, 'pending')
  assert.equal(failure.payment, 'unknown')
  assert.equal(other.status(q.token).payment, 'unknown')
  assert.equal(db.list()[0].payment, 'paid')
  events.unreadable = false
  assert.equal((await guestStatus.refresh(q.token)).payment, 'paid')
  row.type = 'cancellation'
  assert.equal((await guestStatus.refresh(q.token)).status, 'cancelled')
  const after = events.gets
  row.type = 'reservation'
  assert.equal((await other.refresh(q.token)).status, 'cancelled')
  assert.equal(events.gets, after)
  assert.equal(events.mail.length, 0)
  assert.equal(events.write, 1)
  await db.offer(trip, 'saphir')
})
test('A status check while the initial write is in flight cannot replace its sole confirmation', async (t) => {
  const { db, start, events, folder } = await system()
  const reader = start(true)
  t.after(() => {
    db.close()
    reader.close()
    folder.remove()
  })
  const q = await db.offer(trip, 'saphir')
  const started = Promise.withResolvers<void>(),
    release = Promise.withResolvers<void>()
  events.created = async () => {
    started.resolve()
    await release.promise
  }
  const sent = db.submit(accept(q.token))
  await started.promise
  const before = events.gets
  const refresh = reader.refresh(q.token)
  release.resolve()
  const [a, b] = await Promise.all([sent, refresh])
  assert.deepEqual(a, b)
  assert.equal(b.notification, 'accepted')
  assert.equal(events.write, 1)
  assert.equal(events.mail.length, 1)
  assert.equal(events.gets - before, 2)
})
test('Unsent confirmation across Berlin midnight requires manual review, including a later recovery', async (t) => {
  const { db, start, events, folder } = await system()
  const reader = start(true)
  t.after(() => {
    db.close()
    reader.close()
    folder.remove()
  })
  events.time = Date.parse('2026-11-14T23:59:58+01:00')
  const q = await db.offer(trip, 'saphir')
  assert.equal(q.price.cancelRate, 0)
  events.created = async () => {
    events.time += 4000
  }
  assert.equal((await db.submit(accept(q.token))).status, 'review')
  assert.equal((await reader.refresh(q.token)).status, 'review')
  assert.equal((await db.reconcile(q.id, true)).status, 'review')
  assert.equal(db.list()[0].notification, 'none')
  assert.equal(events.mail.length, 0)
  await assert.rejects(db.offer(trip, 'saphir'), /unavailable/)
})
const failedValidation = {
  status: 400,
  title: 'Bad Request',
  detail: 'Failed validation',
  validation_messages: { error: 'Channel with id 144 not found for user 7' },
}
test('Explicit Create Booking rejection is terminal and holds nights pending an operator decision', async (t) => {
  const { db, start, events, filename, folder } = await system()
  const reader = start(true)
  t.after(() => {
    db.close()
    reader.close()
    folder.remove()
  })
  const q = await db.offer(trip, 'saphir')
  events.failure = failedValidation
  assert.equal((await db.submit(accept(q.token))).status, 'rejected')
  await assert.rejects(db.offer(trip, 'saphir'), /unavailable/)
  const before = events.gets
  assert.equal((await db.submit(accept(q.token))).status, 'rejected')
  assert.equal((await reader.refresh(q.token)).status, 'rejected')
  assert.equal((await db.reconcile(q.id, true)).status, 'rejected')
  const operator = new DatabaseSync(filename)
  try {
    operator.prepare("UPDATE operations SET state='declined' WHERE id=? AND state='rejected'").run(q.id)
  } finally {
    operator.close()
  }
  assert.equal((await db.submit(accept(q.token))).status, 'declined')
  assert.equal((await reader.refresh(q.token)).status, 'declined')
  assert.equal((await db.reconcile(q.id, true)).status, 'declined')
  assert.equal(events.gets, before)
  assert.equal(events.mail.length, 0)
  assert.equal(events.write, 1)
})
test('Unrecognised errors and contradictory provider replies remain pending with nights held', async (t) => {
  const { db, events, folder } = await system()
  t.after(() => {
    db.close()
    folder.remove()
  })
  const failures: [number, unknown][] = [
    [400, { ...failedValidation, id: 75 }],
    [400, { ...failedValidation, validation_messages: {} }],
    [400, { status: 400, title: 'Bad Request' }],
    [503, failedValidation],
  ]
  for (const [i, [code, body]] of failures.entries()) {
    const slug = Object.keys(units)[i]
    const stay = { ...trip, departure: '2026-12-19' }
    const q = await db.offer(stay, slug)
    events.failure = body
    events.failureStatus = code
    assert.equal((await db.submit(accept(q.token))).status, 'pending')
    assert.equal((await db.refresh(q.token)).status, 'pending')
    await assert.rejects(db.offer(stay, slug), /unavailable/)
  }
  assert.equal(events.write, failures.length)
  assert.equal(events.mail.length, 0)
})

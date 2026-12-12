import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtempDisposableSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { type APIRoute } from 'astro'
import { POST as message } from '../src/pages/api/contact'
import { POST as count } from '../src/pages/api/events'
import { contact, validateContact } from '../src/server/contact'
import { Limit } from '../src/server/rate'
import { Metrics } from '../src/server/metrics'

const data = {
  name: 'Local Test',
  email: 'local-test@example.invalid',
  phone: '',
  message: 'Unverbindliche lokale Prüfung.\nKein Versand.',
  website: '',
}
const origin = 'https://test.example.invalid'
const env = {
  CONTACT_URL: 'https://api.nordsee-buesum-fewo.de/v1/contact',
  CONTACT_ENABLED: 'true',
  PUBLIC_STAGING: 'false',
  BOOKING_ORIGIN: origin,
}
const fresh = (t: TestContext) => {
  mkdirSync('.data', { recursive: true })
  const folder = mkdtempDisposableSync(resolve('.data', 'server-test-'))
  t.after(() => folder.remove())
  return resolve(folder.path, 'events.sqlite')
}

test('Kontakt · Relay nur simulieren, doppelte Freigabe und genau ein bestätigter Versandversuch', async () => {
  let calls = 0
  // Local fake transport only. No HTTP, DNS or SMTP.
  const fake: typeof fetch = async (target, options) => {
    calls++
    assert.equal(target, env.CONTACT_URL)
    assert.equal(options?.method, 'POST')
    assert.deepEqual(JSON.parse(String(options?.body)), data)
    assert.equal(new Headers(options?.headers).get('origin'), origin)
    return Response.json({ accepted: true })
  }
  assert.deepEqual(await contact(data, true, origin, env, fake), { accepted: true, simulated: true })
  for (const patch of [
    { CONTACT_ENABLED: 'false' },
    { PUBLIC_STAGING: 'true' },
    { CONTACT_URL: 'https://unknown.example.invalid' },
    { BOOKING_ORIGIN: 'https://other.example.invalid' },
  ]) {
    await assert.rejects(
      () => contact(data, false, origin, { ...env, ...patch }, fake),
      /contact_unavailable/,
    )
  }
  assert.equal(calls, 0)
  assert.deepEqual(await contact(data, false, origin, env, fake), { accepted: true, simulated: false })
  assert.equal(calls, 1)
})

test('Kontakt · HTTP 200 allein, unerwartete Antwort oder Timeout sind kein Erfolg', async () => {
  for (const response of [
    Response.json({ accepted: false }),
    Response.json({ accepted: 1 }),
    Response.json({ accepted: true }, { status: 202 }),
    Response.json({ accepted: true }, { status: 500 }),
    new Response('invalid'),
    null,
  ]) {
    let calls = 0
    await assert.rejects(
      () =>
        contact(data, false, origin, env, async () => {
          calls++
          if (!response) throw Error('timeout')
          return response
        }),
      /contact_unavailable/,
    )
    assert.equal(calls, 1)
  }
})

test('Kontakt · Feldgrenzen, ungültige Unicode-Folgen, Kopfzeilen und Honeypot', () => {
  for (const patch of [
    { name: 'a'.repeat(101) },
    { email: 'test+@localhost' },
    { email: 'a@@example.net' },
    { email: 'a@b..com' },
    { name: 'test\r\nBcc:spam' },
    { phone: 'nicht anrufen' },
    { extra: 'unbekannt' },
    { message: ' '.repeat(7) },
    { message: 'x'.repeat(4001) },
    { message: '\ud800' },
    { website: 'spam' },
  ])
    assert.throws(() => validateContact({ ...data, ...patch }), /invalid_contact/)
  assert.equal(validateContact({ ...data, message: ' ⛵🌊 ' }).message, '⛵🌊')
})

test('Zeitfenster · Erneut nach dem Ablauf, unabhängig je Anschluss', () => {
  const limit = new Limit(2, 1000)
  limit.take('a', 0)
  limit.take('a', 1)
  limit.take('b', 2)
  assert.throws(() => limit.take('a', 999), /rate_limited/)
  limit.take('a', 1000)
})

test('Statistik · Opt-in, deduplizierte Referenzen, unverbundene Vorgänge und getrennte Vorschau', (t) => {
  const path = fresh(t)
  const a = randomUUID(),
    b = randomUUID()
  const booking = {
    source: 'smoobu',
    type: 'reservation',
    id: 12,
    channel: { id: 45 },
    'is-blocked-booking': false,
  } as const
  let now = new Date('2026-12-01T10:00:00Z')
  const live = new Metrics(false, path, () => now)
  const preview = new Metrics(true, path, () => now)
  try {
    assert.throws(() => live.event(a, 'search'), /missing_session/)
    assert.throws(() => live.event('no session', 'session'), /invalid_session/)
    assert.throws(() => live.event(a, 'booking'), /invalid_action/)
    for (const action of ['session', 'session', 'search', 'search', 'available', 'select', 'checkout'])
      live.event(a, action)
    live.event(b, 'session')
    preview.event(a, 'session')
    assert.throws(() => preview.verifiedDirect(booking, 45, a), /unverified/)
    assert.throws(() => live.verifiedDirect(booking, 6, a), /unverified/)
    assert.equal(live.verifiedDirect(booking, 45, a), true)
    assert.equal(live.verifiedDirect(booking, 45, b), false)
    assert.equal(live.verifiedDirect({ ...booking, id: 13 }, 45, a), true)
    assert.equal(live.verifiedDirect({ ...booking, id: 14 }, 45), true)
    assert.deepEqual(live.report(), {
      mode: 'live',
      from: '2026-11-02',
      through: '2026-12-01',
      sessions: 2,
      searches: 2,
      available: 1,
      selections: 1,
      checkouts: 1,
      confirmedDirect: 3,
      unattributed: 1,
      convertedSessions: 1,
      conversion: null,
    })
    assert.equal(live.report(true).conversion, 0.5)
    assert.equal(preview.report(true).conversion, null)
    assert.equal(preview.report().confirmedDirect, 0)
    const db = new DatabaseSync(path, { readOnly: true })
    try {
      assert.ok(
        db
          .prepare('SELECT key FROM sessions')
          .all()
          .every((row) => row.key !== a && row.key !== b),
      )
    } finally {
      db.close()
    }
    now = new Date('2026-12-30T10:00:00Z')
    assert.equal(live.report().sessions, 2)
    now = new Date('2026-12-31T10:00:00Z')
    assert.equal(live.report().sessions, 0)
    assert.equal(live.report().confirmedDirect, 0)
    assert.equal(live.report(true).conversion, null)
  } finally {
    live.close()
    preview.close()
  }
})

test('Astro-Routen · Kontakt simuliert, Statistik lehnt Buchung und Drittursprung ab', async (t) => {
  const old = process.env
  const local = 'http://localhost:4321'
  process.env = {
    ...old,
    PUBLIC_STAGING: 'true',
    BOOKING_ORIGIN: local,
    CONTACT_ENABLED: 'false',
    METRICS_DB: fresh(t),
  }
  async function send(route: APIRoute, body: unknown, from = local) {
    const request = new Request(local + '/api/' + (route === message ? 'contact' : 'events'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: from },
      body: JSON.stringify(body),
    })
    return await route({ request, clientAddress: '127.0.0.1' } as Parameters<APIRoute>[0])
  }
  try {
    const res = await send(message, { ...data, message: 'ü'.repeat(4000) })
    assert.equal(res.status, 200)
    assert.deepEqual(await res.json(), { accepted: true, simulated: true })
    assert.equal((await send(message, { ...data, website: 'bot' })).status, 422)
    assert.equal((await send(message, data, origin)).status, 403)
    const session = randomUUID()
    assert.equal((await send(count, { session, action: 'session' })).status, 200)
    assert.equal((await send(count, { session, action: 'checkout' })).status, 200)
    assert.equal((await send(count, { session, action: 'simulated' })).status, 400)
    assert.equal((await send(count, { session, action: 'search', name: 'pii' })).status, 400)
    assert.equal((await send(count, { session, action: 'search' }, origin)).status, 403)
    process.env.PUBLIC_STAGING = 'false'
    assert.equal((await send(message, data)).status, 503)
  } finally {
    process.env = old
  }
})

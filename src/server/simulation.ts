import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { isDeepStrictEqual } from 'node:util'
import {
  units,
  type Booking,
  type Price,
  type Quote,
  type Slug,
  type Source,
  type Trip,
  type Search,
} from '../lib/contract'
import { search, calendar, type Inventory } from './inventory'
import { addDays, duration, isSlug, parseTrip, Problem, windowAt } from './pricing'

// This adapter has no path to a provider write, no credentials and no guest identities.
type State = Booking['status'] | 'offered'
type Entry = {
  id: string
  slug: Slug
  snapshot: string
  expires: number
  state: State
  replacement: string | null
}
type Selection = Pick<Quote, 'price' | 'trip' | 'source'>
type Clock = () => number
type Fault = 'beforeWrite' | 'lostReply' | 'mismatch'

const digest = (data: string) => createHash('sha256').update(data).digest('hex')
const derive = (token: string, id: string) => createHmac('sha256', token).update(id).digest('base64url')
const TTL = 15 * 60_000
const status = (id: string, state: Booking['status']): Booking => ({ id, status: state, payment: 'unpaid' })

export class Simulation {
  private db: DatabaseSync

  constructor(
    private config: Inventory,
    filename = process.env.SIMULATION_DB || '.data/preview.sqlite',
    private clock: Clock = Date.now,
    private fault?: Fault,
  ) {
    if (!config.preview) throw new Problem(403, 'simulation_disabled')
    if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true })
    this.db = new DatabaseSync(filename)
    this.db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = FULL;
      CREATE TABLE IF NOT EXISTS offers (
        id TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, slug TEXT NOT NULL, snapshot TEXT NOT NULL,
        expires INTEGER NOT NULL, state TEXT NOT NULL, replacement TEXT,
        accepted_at INTEGER, payment TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment = 'unpaid')
      );
      CREATE INDEX IF NOT EXISTS offer_expiry ON offers(expires);
      CREATE TABLE IF NOT EXISTS locks (
        slug TEXT NOT NULL, night TEXT NOT NULL, operation TEXT NOT NULL REFERENCES offers(id),
        PRIMARY KEY (slug, night)
      );
      CREATE INDEX IF NOT EXISTS locks_night ON locks(night);
      CREATE TABLE IF NOT EXISTS mock_provider (
        reference TEXT PRIMARY KEY, operation TEXT UNIQUE NOT NULL, response TEXT NOT NULL
      );
    `)
  }

  close() {
    this.db.close()
  }

  private held(slug: Slug, trip: Trip) {
    return this.db
      .prepare('SELECT 1 FROM locks WHERE slug = ? AND night >= ? AND night < ? LIMIT 1')
      .get(slug, trip.arrival, trip.departure)
  }

  // Keep the upstream result pristine in live mode, even during automatic offline fallback.
  async search(trip: Trip, original?: Source): Promise<Search> {
    const data = await search(trip, this.config, original)
    if (this.config.source !== 'fixture' || data.source !== 'fixture') return data
    const holds = this.db
      .prepare(
        `SELECT l.slug, max(o.state = 'simulated') AS occupied
      FROM locks l JOIN offers o ON o.id = l.operation
      WHERE l.night >= ? AND l.night < ? GROUP BY l.slug`,
      )
      .all(trip.arrival, trip.departure)
    for (const [i, row] of data.results.entries()) {
      const hold = holds.find((item) => item.slug === row.slug)
      if (hold && row.status !== 'capacity' && row.status !== 'late' && row.status !== 'occupied') {
        data.results[i] = { slug: row.slug, status: hold.occupied ? 'occupied' : 'request' }
      }
    }
    data.results.sort((a, b) => Number(b.status === 'available') - Number(a.status === 'available'))
    return data
  }

  async calendar(month: string, apartment: Slug = 'saphir') {
    const data = await calendar(month, this.config, true, apartment)
    if (this.config.source !== 'fixture') return data
    const holds = this.db
      .prepare(
        `SELECT l.night, o.state FROM locks l JOIN offers o ON o.id = l.operation
      WHERE l.slug = ? AND l.night BETWEEN ? AND ?`,
      )
      .all(apartment, month + '-01', month + '-31')
    for (const day of data.days) {
      const hold = holds.find((item) => item.night === day.date)
      if (!hold) continue
      day.availability = hold.state === 'simulated' ? 'unavailable' : 'unknown'
      day.priceCents = day.minimumNights = null
    }
    return data
  }

  private atomic<T>(task: () => T): T {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const result = task()
      this.db.exec('COMMIT')
      return result
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }

  private lookup(token: string): Entry {
    const row = this.db.prepare('SELECT * FROM offers WHERE token_hash = ?').get(digest(token))
    if (!row) throw new Problem(404, 'unknown_quote')
    return row as unknown as Entry
  }

  private show(entry: Entry, token: string): Quote {
    const saved: Selection = JSON.parse(entry.snapshot)
    return { ...saved, slug: entry.slug, id: entry.id, expires: new Date(entry.expires).toISOString(), token }
  }

  private issue(slug: Slug, trip: Trip, source: Source, price: Price, previous?: string): Quote {
    const id = randomUUID()
    const token = previous ? derive(previous, id) : randomBytes(32).toString('base64url')
    const expires = this.clock() + TTL
    const saved = JSON.stringify({ trip, source, price })
    this.db
      .prepare(
        `INSERT INTO offers(id, token_hash, slug, snapshot, expires, state)
      VALUES (?, ?, ?, ?, ?, 'offered')`,
      )
      .run(id, digest(token), slug, saved, expires)
    return { id, token, slug, trip, source, price, expires: new Date(expires).toISOString() }
  }

  async offer(raw: unknown, slug: unknown): Promise<Quote> {
    if (!isSlug(slug)) throw new Problem(400, 'invalid_apartment')
    const trip = parseTrip(raw, this.config.now())
    const { source, results } = await this.search(trip)
    const result = results.find((item) => item.slug === slug)
    if (!result || result.status === 'error') throw new Problem(503, 'no_offer')
    const price = result.price
    if (!price || result.status !== 'available') throw new Problem(409, 'unavailable')
    return this.atomic(() => {
      if (this.config.source === 'fixture' && this.held(slug, trip)) throw new Problem(409, 'unavailable')
      this.db
        .prepare(
          `DELETE FROM offers WHERE state IN ('offered','expired','unavailable','changed')
        AND expires < ?`,
        )
        .run(this.clock() - 86_400_000)
      return this.issue(slug, trip, source, price)
    })
  }

  private projection(quote: Quote) {
    const { id, trip, slug, price } = quote
    return {
      type: 'reservation',
      operation: id,
      channel: 'preview',
      apartment: units[slug].id,
      arrival: trip.arrival,
      departure: trip.departure,
      adults: trip.adults,
      children: trip.teens + trip.children + trip.infants,
      payment: 'unpaid',
      amountCents: price.stay,
      depositCents: price.deposit,
      currency: 'EUR',
      snapshotHash: digest(JSON.stringify({ trip, price })),
    }
  }

  // Commit an independent response before returning. Fault injection is only available to unit tests.
  private sendToSimulator(quote: Quote) {
    if (this.fault === 'beforeWrite') throw new Error('simulated connection failure')
    const record = this.projection(quote)
    if (this.fault === 'mismatch') record.amountCents++
    const reference = 'TEST-' + randomUUID()
    this.db
      .prepare('INSERT INTO mock_provider(reference, operation, response) VALUES (?, ?, ?)')
      .run(reference, quote.id, JSON.stringify(record))
    if (this.fault === 'lostReply') throw new Error('simulated timeout')
  }

  private reconcile(quote: Quote): Booking {
    const row = this.db
      .prepare('SELECT reference, response FROM mock_provider WHERE operation = ?')
      .get(quote.id)
    const blocked = this.db
      .prepare(
        `SELECT count(*) AS nights FROM locks
      WHERE operation = ? AND slug = ? AND night >= ? AND night < ?`,
      )
      .get(quote.id, quote.slug, quote.trip.arrival, quote.trip.departure)
    if (
      !row?.reference ||
      typeof row.response !== 'string' ||
      blocked?.nights !== duration(quote.trip) ||
      !isDeepStrictEqual(JSON.parse(row.response), this.projection(quote))
    )
      return status(quote.id, 'pending')
    this.db.prepare("UPDATE offers SET state = 'simulated' WHERE id = ? AND state = 'pending'").run(quote.id)
    return status(quote.id, 'simulated')
  }

  private existing(entry: Entry, token: string): Booking | undefined {
    if (entry.state === 'offered') return undefined
    if (entry.state === 'pending') return this.reconcile(this.show(entry, token))
    if (entry.state === 'changed' && entry.replacement) {
      const next = derive(token, entry.replacement)
      return { ...status(entry.id, 'changed'), quote: this.show(this.lookup(next), next) }
    }
    return status(entry.id, entry.state)
  }

  private finish(id: string, state: 'expired' | 'unavailable' | 'changed', quote?: Quote): Booking {
    this.db
      .prepare('UPDATE offers SET state = ?, replacement = ? WHERE id = ?')
      .run(state, quote?.id ?? null, id)
    return { ...status(id, state), ...(quote && { quote }) }
  }

  async book(token: unknown, accepted: unknown): Promise<Booking> {
    if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token) || accepted !== true)
      throw new Problem(400, 'confirmation_required')
    const entry = this.lookup(token)
    const previous = this.existing(entry, token)
    if (previous) return previous
    const quote = this.show(entry, token)
    const { trip, slug, id, source } = quote
    // Allow retrieval after expiry, never a new write. Preserve the original source for revalidation.
    const current =
      entry.expires > this.clock() && trip.arrival >= windowAt(this.config.now()).earliest
        ? (await this.search(trip, source)).results.find((item) => item.slug === slug)
        : undefined

    const decision = this.atomic((): Booking | undefined => {
      // Another request may have won while inventory was in flight.
      const prior = this.existing(this.lookup(token), token)
      if (prior) return prior
      if (entry.expires <= this.clock()) return this.finish(id, 'expired')
      if (trip.arrival < windowAt(this.config.now()).earliest) return this.finish(id, 'unavailable')
      if (!current || current.status === 'error') return status(id, 'error')
      if (!current.price || current.status !== 'available') return this.finish(id, 'unavailable')
      if (this.held(slug, trip)) return this.finish(id, 'unavailable')
      if (!isDeepStrictEqual(quote.price, current.price)) {
        const replacement = this.issue(slug, trip, source, current.price, token)
        return this.finish(id, 'changed', replacement)
      }
      const lock = this.db.prepare('INSERT INTO locks(slug, night, operation) VALUES (?, ?, ?)')
      for (let d = trip.arrival; d < trip.departure; d = addDays(d, 1)) lock.run(slug, d, id)
      this.db
        .prepare("UPDATE offers SET state = 'pending', accepted_at = ? WHERE id = ?")
        .run(this.clock(), id)
    })
    if (decision) return decision

    // A restart from here only reads back. A missing or mismatched response remains locked for review.
    try {
      this.sendToSimulator(quote)
      return this.reconcile(quote)
    } catch {
      return status(id, 'pending')
    }
  }
}

export async function withSimulation<T>(config: Inventory, fn: (s: Simulation) => Promise<T>): Promise<T> {
  const simulation = new Simulation(config)
  try {
    return await fn(simulation)
  } finally {
    simulation.close()
  }
}

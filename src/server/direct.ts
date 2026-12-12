import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomUUID, createHmac } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { isAbsolute, resolve, relative } from 'node:path'
import { units, type Quote, type Lang, type Trip, type Slug, type Price } from '../lib/contract'
import { policy } from '../lib/policy'
import { addDays, calculate, parseTrip, Problem, isSlug, record, windowAt, VERSION } from './pricing'
import { search, type Inventory } from './inventory'
import { Smoobu, apiKeys, sha, note, matches, type Pin, type Transfer } from './smoobu'
import { guestOf, isIban } from './guest'
import { confirmation } from './confirmation'
import { Metrics } from './metrics'

type Provider = Pick<Smoobu, 'verify' | 'find' | 'read' | 'create' | 'confirm'>
export type LiveConfig = { pin: Pin; bank: Transfer; filename: string; metricsFile?: string }
type Phase =
  | 'offered'
  | 'changed'
  | 'expired'
  | 'unavailable'
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'review'
  | 'rejected'
  | 'declined'
type Payment = 'open' | 'partial' | 'paid' | 'unknown'
type Row = {
  id: string
  revision: number
  slug: Slug
  expires: number
  snapshot: string
  state: Phase
  replacement: string | null
  remote: number | null
  receiver: string
  language: Lang
  payment: Payment
  notification: 'none' | 'sending' | 'accepted' | 'unclear'
  session_hash: string | null
  accepted: number | null
  check_failed: number | null
}
type Outcome = {
  id: string
  status: Phase
  payment: Payment
  notification: Row['notification']
  quote?: Quote
}
const disabled = () => new Problem(503, 'direct_disabled')
const previousToken = (token: string, id: string) =>
  createHmac('sha256', token).update(id).digest('base64url')
const quoteFrom = (row: Row, token = ''): Quote => ({
  ...JSON.parse(row.snapshot),
  id: row.id,
  slug: row.slug,
  source: 'live',
  expires: new Date(row.expires).toISOString(),
  token,
})
const active = (r: Row) => r.accepted !== null && ['pending', 'confirmed', 'review'].includes(r.state)
const uncertain = (r: Row): Outcome => ({
  id: r.id,
  status: 'pending',
  payment: 'unknown',
  notification: r.notification,
})
const result = (r: Row): Outcome =>
  r.check_failed && active(r)
    ? uncertain(r)
    : {
        id: r.id,
        status: r.state,
        payment: r.payment,
        notification: r.notification,
        ...(r.state === 'confirmed' ? { quote: quoteFrom(r) } : {}),
      }
const running = new Map<string, Promise<Outcome>>()
const lookupSql = 'SELECT operations.*,check_failed FROM operations LEFT JOIN provider_checks ON operation=id'
const validNumber = (n: number) => Number.isSafeInteger(n) && n > 0
export function settings(env = process.env, write = false): LiveConfig {
  const {
    SMOOBU_CONFIG_SHA256: account,
    SMOOBU_PRICE_UNIT: unit,
    DIRECT_DB: filename,
    TRANSFER_RECIPIENT: recipient,
    TRANSFER_IBAN: iban,
  } = env
  const channel = Number(env.SMOOBU_CHANNEL_TYPE),
    readChannel = Number(env.SMOOBU_CHANNEL_ID)
  if (
    !account ||
    !/^[a-f0-9]{64}$/.test(account) ||
    !['eur', 'cent'].includes(unit || '') ||
    !validNumber(channel) ||
    channel === 11 ||
    !validNumber(readChannel) ||
    !filename ||
    !isAbsolute(filename) ||
    !relative(resolve('.'), filename).startsWith('..' + (process.platform === 'win32' ? '\\' : '/')) ||
    !recipient ||
    /[<>\r\n]/.test(recipient) ||
    !iban ||
    !isIban(iban) ||
    !policy.approved ||
    env.PUBLIC_STAGING !== 'false' ||
    env.INVENTORY !== 'live' ||
    env.BOOKING_ORIGIN !== 'https://www.nordsee-buesum-fewo.de' ||
    env.DIRECT_POLICY !== VERSION ||
    (write &&
      (env.DIRECT_WRITE !== 'approved' ||
        env.DIRECT_CONFIRMATION !== 'smoobu-api-only' ||
        env.DIRECT_ACCOUNT_VERIFIED !== account ||
        env.DIRECT_RELEASE !== VERSION))
  )
    throw disabled()
  return {
    pin: { account, unit: unit as Pin['unit'], channel, readChannel },
    bank: { recipient, iban },
    filename,
    metricsFile: env.METRICS_DB,
  }
}
export class Direct {
  private db: DatabaseSync
  constructor(
    private inventory: Inventory,
    private provider: Provider,
    private config: LiveConfig,
    private clock: () => number = Date.now,
  ) {
    if (inventory.preview || inventory.source !== 'live') throw disabled()
    this.db = new DatabaseSync(config.filename)
    this.db.exec(`
   PRAGMA busy_timeout=5000;
   PRAGMA journal_mode=WAL;
   PRAGMA synchronous=FULL;
   PRAGMA secure_delete=ON;
   CREATE TABLE IF NOT EXISTS operations (
     id TEXT PRIMARY KEY, revision INTEGER NOT NULL DEFAULT 0, digest TEXT UNIQUE NOT NULL, slug TEXT NOT NULL, expires INTEGER NOT NULL,
     snapshot TEXT NOT NULL, state TEXT NOT NULL, replacement TEXT, accepted INTEGER, remote INTEGER UNIQUE,
     receiver TEXT, language TEXT, payment TEXT NOT NULL DEFAULT 'unknown', notification TEXT NOT NULL DEFAULT 'none',
     refund TEXT NOT NULL DEFAULT 'none', session_hash TEXT, changed INTEGER NOT NULL
   );
   CREATE TABLE IF NOT EXISTS nights(
     slug TEXT NOT NULL, day TEXT NOT NULL, operation TEXT NOT NULL REFERENCES operations(id),
     PRIMARY KEY(slug,day)
   );
   CREATE INDEX IF NOT EXISTS nights_op ON nights(operation);
   CREATE TABLE IF NOT EXISTS provider_checks(
     operation TEXT PRIMARY KEY REFERENCES operations(id), busy_until INTEGER NOT NULL,
     check_failed INTEGER NOT NULL DEFAULT 0, checked INTEGER
   );
   CREATE TABLE IF NOT EXISTS history(operation TEXT NOT NULL, at INTEGER NOT NULL, state TEXT NOT NULL, payment TEXT NOT NULL, notification TEXT NOT NULL, refund TEXT NOT NULL);
   CREATE TRIGGER IF NOT EXISTS transitions AFTER UPDATE OF state,payment,notification,refund ON operations
   WHEN new.state!=old.state OR new.payment!=old.payment OR new.notification!=old.notification OR new.refund!=old.refund
   BEGIN INSERT INTO history VALUES(new.id,new.changed,new.state,new.payment,new.notification,new.refund); END;
   `)
  }
  close() {
    this.db.close()
  }
  private atomic<T>(fn: () => T) {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const value = fn()
      this.db.exec('COMMIT')
      return value
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }
  private byId(id: string) {
    const row = this.db.prepare(lookupSql + ' WHERE id=?').get(id)
    if (!row) throw new Problem(404, 'unknown_operation')
    return row as unknown as Row
  }
  private lookup(token: unknown) {
    if (typeof token !== 'string' || !/^[-_a-zA-Z0-9]{43}$/.test(token))
      throw new Problem(400, 'invalid_token')
    const row = this.db.prepare(lookupSql + ' WHERE digest=?').get(sha(token))
    if (!row) throw new Problem(404, 'unknown_offer')
    return row as unknown as Row
  }
  private issued(row: Row, token: string): Outcome {
    if (row.state === 'changed' && row.replacement) {
      const key = previousToken(token, row.replacement)
      return { ...result(row), quote: quoteFrom(this.lookup(key), key) }
    }
    return result(row)
  }
  private set(id: string, state: Phase, next?: Quote): Outcome {
    this.db
      .prepare('UPDATE operations SET state=?,replacement=?,changed=? WHERE id=?')
      .run(state, next?.id ?? null, this.clock(), id)
    return { ...result(this.byId(id)), ...(next ? { quote: next } : {}) }
  }
  private held(slug: Slug, trip: Trip) {
    return this.db
      .prepare('SELECT 1 FROM nights WHERE slug=? AND day>=? AND day<? LIMIT 1')
      .get(slug, trip.arrival, trip.departure)
  }
  private async check(trip: Trip, slug: Slug) {
    const found = (await search(trip, this.inventory, 'live')).results.find((r) => r.slug === slug)
    if (!found || found.status === 'error') throw new Problem(503, 'inventory_pending')
    if (!found.price || found.status !== 'available') throw new Problem(409, 'unavailable')
    if (found.price.total === null || found.price.tax === null) throw new Problem(422, 'incomplete_price')
    await this.provider.verify(slug, trip, found.price.base, this.config.pin)
    return found.price
  }
  private issue(trip: Trip, slug: Slug, price: Price, previous?: string): Quote {
    const id = randomUUID(),
      token = previous ? previousToken(previous, id) : randomBytes(32).toString('base64url'),
      now = this.clock()
    const expires = now + 15 * 60 * 1000
    this.db
      .prepare(
        "INSERT INTO operations(id,digest,slug,expires,snapshot,state,changed) VALUES(?,?,?,?,?,'offered',?)",
      )
      .run(id, sha(token), slug, expires, JSON.stringify({ trip, price }), now)
    return { id, token, trip, slug, price, expires: new Date(expires).toISOString(), source: 'live' }
  }
  async offer(raw: unknown, slug: unknown) {
    if (!isSlug(slug)) throw new Problem(400, 'invalid_apartment')
    const trip = parseTrip(raw, this.inventory.now())
    const price = await this.check(trip, slug)
    return this.atomic(() => {
      if (this.held(slug, trip)) throw new Problem(409, 'unavailable')
      this.db
        .prepare('DELETE FROM operations WHERE accepted IS NULL AND expires < ?')
        .run(this.clock() - 86400000)
      this.db
        .prepare('UPDATE operations SET session_hash=NULL WHERE session_hash IS NOT NULL AND accepted<?')
        .run(this.clock() - 29 * 86400000)
      return this.issue(trip, slug, price)
    })
  }
  status(token: unknown) {
    const row = this.lookup(token)
    if (row.state === 'offered') {
      if (row.expires > this.clock()) return { ...result(row), quote: quoteFrom(row, String(token)) }
      // Another worker may have accepted the offer between our read and expiry check.
      this.db
        .prepare("UPDATE operations SET state='expired',changed=? WHERE id=? AND state='offered'")
        .run(this.clock(), row.id)
      return this.issued(this.byId(row.id), String(token))
    }
    return this.issued(row, String(token))
  }
  async refresh(token: unknown): Promise<Outcome> {
    const row = this.lookup(token)
    if (!active(row)) return this.status(token)
    return this.reconcile(row.id, false)
  }
  // Claim inside the local transaction. A crashed worker's read lease expires, never its night locks.
  private claim(id: string) {
    const now = this.clock()
    const lease = this.db
      .prepare(
        `INSERT INTO provider_checks(operation,busy_until) VALUES(?,?)
     ON CONFLICT(operation) DO UPDATE SET busy_until=excluded.busy_until WHERE busy_until<=?`,
      )
      .run(id, now + 60000, now)
    if (!lease.changes) return null
    return Number(
      this.db.prepare('UPDATE operations SET revision=revision+1 WHERE id=? RETURNING revision').get(id)!
        .revision,
    )
  }
  private run(id: string, ticket: number, task: () => Promise<Outcome>) {
    const key = this.config.filename + '/' + id
    const pending = task().finally(() => {
      if (running.get(key) === pending) running.delete(key)
      this.db
        .prepare(
          'UPDATE provider_checks SET busy_until=0 WHERE operation=? AND EXISTS (SELECT 1 FROM operations WHERE id=? AND revision=?)',
        )
        .run(id, id, ticket)
    })
    running.set(key, pending)
    return pending
  }
  async submit(payload: Record<string, unknown>): Promise<Outcome> {
    const { token, guest, accepted, version, session } = payload
    if (typeof token !== 'string' || accepted !== true) throw new Problem(400, 'confirmation_required')
    const row = this.lookup(token)
    if (row.state !== 'offered') return this.issued(row, token)
    const g = guestOf(guest)
    const q = quoteFrom(row, token),
      { id, trip, slug } = q
    if (q.price.version !== version) throw new Problem(400, 'wrong_terms')
    let price: Price | undefined
    if (row.expires > this.clock() && trip.arrival >= windowAt(this.inventory.now()).earliest) {
      try {
        price = await this.check(trip, slug)
      } catch (e) {
        if (!(e instanceof Problem) || e.status !== 409) throw e
      }
    }
    const done = this.atomic(() => {
      const stored = this.byId(id)
      if (stored.state !== 'offered') return this.issued(stored, token)
      if (row.expires <= this.clock()) return this.set(id, 'expired')
      const acceptedAt = this.inventory.now()
      if (!price || trip.arrival < windowAt(acceptedAt).earliest || this.held(slug, trip))
        return this.set(id, 'unavailable')
      price = calculate(trip, price.base, acceptedAt)
      if (!isDeepStrictEqual(q.price, price))
        return this.set(id, 'changed', this.issue(trip, slug, price, token))
      const reserve = this.db.prepare('INSERT INTO nights VALUES(?,?,?)')
      for (let d = trip.arrival; d < trip.departure; d = addDays(d, 1)) reserve.run(slug, d, id)
      const metric =
        typeof session === 'string' && /^[a-f0-9-]{36}$/i.test(session)
          ? sha('live/' + session.toLowerCase())
          : null
      this.db
        .prepare(
          "UPDATE operations SET state='pending',receiver=?,language=?,accepted=?,changed=?,session_hash=? WHERE id=?",
        )
        .run(
          sha(id + '/' + g.email.toLowerCase()),
          g.language,
          acceptedAt.getTime(),
          this.clock(),
          metric,
          id,
        )
      const ticket = this.claim(id)
      if (ticket === null) throw disabled()
      return ticket
    })
    if (typeof done !== 'number') return done
    // The intent and occupied nights are durable before the one and only reservation request.
    return this.run(id, done, async () => {
      try {
        const remote = await this.provider.create(q, g, this.config.pin)
        this.db
          .prepare('UPDATE operations SET remote=? WHERE id=? AND remote IS NULL AND revision=?')
          .run(remote, id, done)
      } catch (error) {
        if (error instanceof Problem && error.code === 'reservation_rejected') {
          this.db
            .prepare(
              "UPDATE operations SET state='rejected',changed=? WHERE id=? AND revision=? AND state='pending' AND remote IS NULL",
            )
            .run(this.clock(), id, done)
          return result(this.byId(id))
        }
        // Transport failures and unrecognised responses never justify a retry or releasing nights.
      }
      return this.readBack(id, done, true)
    })
  }
  async reconcile(id: string, allowMail = false): Promise<Outcome> {
    const existing = running.get(this.config.filename + '/' + id)
    if (existing && !allowMail) return existing
    const ticket = this.atomic(() => {
      const row = this.byId(id)
      if (!active(row)) return result(row)
      return this.claim(id) ?? uncertain(row)
    })
    if (typeof ticket !== 'number') return ticket
    return this.run(id, ticket, () => this.readBack(id, ticket, allowMail))
  }
  private async readBack(id: string, ticket: number, allowMail: boolean): Promise<Outcome> {
    const row = this.byId(id)
    const stale = () => {
      const latest = this.byId(id)
      return latest.revision !== ticket || !active(latest)
    }
    const checked = (failed: boolean) =>
      this.db
        .prepare('UPDATE provider_checks SET check_failed=?,checked=? WHERE operation=?')
        .run(Number(failed), this.clock(), id)
    if (stale()) return result(this.byId(id))
    const q = quoteFrom(row)
    let remote: number, r: Record<string, unknown>
    try {
      remote = row.remote ?? (await this.provider.find(q))
      r = await this.provider.read(remote)
      if (
        r.id !== remote ||
        !record(r.apartment) ||
        r.apartment.id !== units[q.slug].id ||
        r.notice !== note(q)
      )
        throw disabled()
      const cancelled = r.type === 'cancellation'
      const valid =
        matches(q, cancelled ? { ...r, type: 'reservation' } : r, this.config.pin, row.receiver) &&
        (cancelled || !row.remote || (await this.provider.find(q)) === remote)
      if (!valid || cancelled) {
        return this.atomic(() => {
          if (stale()) return result(this.byId(id))
          checked(false)
          if (!valid) return this.set(id, 'review')
          this.db
            .prepare("UPDATE operations SET state='cancelled',remote=?,changed=?,refund='check' WHERE id=?")
            .run(remote, this.clock(), id)
          this.db.prepare('DELETE FROM nights WHERE operation=?').run(id)
          return result(this.byId(id))
        })
      }
    } catch {
      return this.atomic(() => {
        if (!stale()) checked(true)
        return result(this.byId(id))
      })
    }
    const payment: Payment =
      r['price-paid'] === 'Yes'
        ? 'paid'
        : r['price-paid'] !== 'No'
          ? 'unknown'
          : r['prepayment-paid'] === 'Yes' && q.price.deposit > 0
            ? 'partial'
            : r['prepayment-paid'] === 'No'
              ? 'open'
              : 'unknown'
    const owner = this.atomic(() => {
      const live = this.byId(id)
      if (stale()) return false
      checked(false)
      // A previous day's snapshot can contain stale payment dates or a different cancellation charge.
      const overdue =
        live.notification === 'none' &&
        (live.accepted === null ||
          q.price.version !== VERSION ||
          windowAt(new Date(live.accepted)).today !== windowAt(this.inventory.now()).today)
      this.db
        .prepare('UPDATE operations SET state=?,remote=?,payment=?,changed=? WHERE id=?')
        .run(overdue ? 'review' : 'confirmed', remote, payment, this.clock(), id)
      if (overdue || !allowMail || payment === 'unknown' || live.notification !== 'none') return false
      return (
        this.db
          .prepare(
            "UPDATE operations SET notification='sending',changed=? WHERE id=? AND notification='none'",
          )
          .run(this.clock(), id).changes === 1
      )
    })
    if (owner) {
      let mail = 'unclear'
      try {
        const { subject, body } = confirmation(q, row.language, this.config.bank, payment)
        await this.provider.confirm(remote, subject, body)
        mail = 'accepted'
      } catch {
        /* Never resend after an ambiguous response. */
      }
      this.db.prepare('UPDATE operations SET notification=?,changed=? WHERE id=?').run(mail, this.clock(), id)
    }
    if (row.session_hash && this.byId(id).state === 'confirmed') {
      try {
        const metrics = new Metrics(false, this.config.metricsFile, this.inventory.now)
        try {
          metrics.verifiedDirect(
            {
              source: 'smoobu',
              id: remote,
              type: 'reservation',
              channel: { id: this.config.pin.readChannel },
              'is-blocked-booking': false,
            },
            this.config.pin.readChannel,
            undefined,
            row.session_hash,
          )
          this.db.prepare('UPDATE operations SET session_hash=NULL WHERE id=?').run(id)
        } finally {
          metrics.close()
        }
      } catch {
        /* Measurement must not affect a reservation. */
      }
    }
    return result(this.byId(id))
  }
  list() {
    return this.db
      .prepare(
        'SELECT id,remote,slug,state,payment,notification,refund,changed,check_failed,checked FROM operations LEFT JOIN provider_checks ON operation=id WHERE accepted IS NOT NULL ORDER BY changed DESC',
      )
      .all()
  }
}
export function liveService(inventory: Inventory, write = false, env = process.env) {
  const config = settings(env, write)
  return new Direct(inventory, new Smoobu(apiKeys(env), fetch, write), config)
}

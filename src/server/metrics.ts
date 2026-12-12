import { createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { Problem, windowAt, addDays } from './pricing'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const actions = ['session', 'search', 'available', 'select', 'checkout'] as const
const hash = (s: string) => createHash('sha256').update(s).digest('hex')

/** Supplied only by a trusted server adapter after provider read-back, never by the events route. */
type VerifiedReservation = {
  source: 'smoobu'
  id: number
  type: 'reservation'
  channel: { id: number }
  'is-blocked-booking': false
}

export class Metrics {
  private db: DatabaseSync
  private mode: string
  constructor(
    preview: boolean,
    filename = process.env.METRICS_DB || '.data/metrics.sqlite',
    private now = () => new Date(),
  ) {
    this.mode = preview ? 'preview' : 'live'
    if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true })
    this.db = new DatabaseSync(filename)
    this.db.exec(`
      PRAGMA busy_timeout = 3000;
      PRAGMA secure_delete = ON;
      CREATE TABLE IF NOT EXISTS sessions (
        key TEXT PRIMARY KEY, mode TEXT NOT NULL, day TEXT NOT NULL,
        searches INTEGER NOT NULL DEFAULT 0, available INTEGER NOT NULL DEFAULT 0,
        selections INTEGER NOT NULL DEFAULT 0, checkouts INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS sessions_day ON sessions(day);
      CREATE TABLE IF NOT EXISTS confirmed (
        reference_hash TEXT PRIMARY KEY, day TEXT NOT NULL, session_key TEXT REFERENCES sessions(key) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS confirmed_day ON confirmed(day);
    `)
  }

  close() {
    this.db.close()
  }

  private key(session: unknown) {
    if (typeof session !== 'string' || !uuid.test(session)) throw new Problem(400, 'invalid_session')
    return hash(this.mode + '/' + session.toLowerCase())
  }

  private purge() {
    const day = windowAt(this.now()).today
    const cutoff = addDays(day, -29)
    this.db.prepare('DELETE FROM confirmed WHERE day < ?').run(cutoff)
    this.db.prepare('DELETE FROM sessions WHERE day < ?').run(cutoff)
    return day
  }

  event(session: unknown, action: unknown) {
    const key = this.key(session)
    if (!actions.some((a) => a === action)) throw new Problem(400, 'invalid_action')
    const day = this.purge()
    if (action === 'session') {
      this.db
        .prepare('INSERT OR IGNORE INTO sessions(key, mode, day) VALUES (?,?,?)')
        .run(key, this.mode, day)
    } else {
      // Only after the opt-in event. No free-form client strings or dates in the ledger.
      const result = this.db
        .prepare(
          `UPDATE sessions SET
        searches = searches + (? = 'search'), available = available + (? = 'available'),
        selections = selections + (? = 'select'), checkouts = checkouts + (? = 'checkout')
        WHERE key = ?`,
        )
        .run(String(action), String(action), String(action), String(action), key)
      if (!result.changes) throw new Problem(409, 'missing_session')
    }
    return { accepted: true }
  }

  // Deliberately unreachable from the preview simulator and the public API.
  verifiedDirect(
    readBack: VerifiedReservation,
    websiteChannel: number,
    session?: string,
    sessionHash?: string,
  ) {
    if (
      this.mode !== 'live' ||
      readBack.source !== 'smoobu' ||
      readBack.type !== 'reservation' ||
      readBack['is-blocked-booking'] !== false ||
      !Number.isSafeInteger(readBack.id) ||
      readBack.id < 1 ||
      !Number.isSafeInteger(websiteChannel) ||
      websiteChannel < 1 ||
      readBack.channel?.id !== websiteChannel
    )
      throw new Problem(400, 'unverified')
    const day = this.purge()
    const result = this.db
      .prepare(
        `INSERT OR IGNORE INTO confirmed(reference_hash, day, session_key)
      VALUES (?, ?, (SELECT key FROM sessions WHERE key = ? AND mode = 'live'))`,
      )
      .run(
        hash('smoobu/' + readBack.id),
        day,
        session ? this.key(session) : sessionHash && /^[a-f0-9]{64}$/.test(sessionHash) ? sessionHash : null,
      )
    return result.changes === 1
  }

  report(attributionVerified = false) {
    const through = this.purge()
    const row = this.db
      .prepare(
        `SELECT count(*) AS sessions, sum(searches) AS searches,
      sum(available) AS available, sum(selections) AS selections, sum(checkouts) AS checkouts
      FROM sessions WHERE mode = ?`,
      )
      .get(this.mode)!
    const confirmed = this.db
      .prepare(
        `SELECT count(*) AS bookings, count(session_key) AS linked,
      count(DISTINCT session_key) AS converted FROM confirmed WHERE ? = 'live'`,
      )
      .get(this.mode)!
    const sessions = Number(row.sessions)
    const converted = Number(confirmed.converted)
    return {
      mode: this.mode,
      from: addDays(through, -29),
      through,
      sessions,
      searches: Number(row.searches),
      available: Number(row.available),
      selections: Number(row.selections),
      checkouts: Number(row.checkouts),
      confirmedDirect: Number(confirmed.bookings),
      unattributed: Number(confirmed.bookings) - Number(confirmed.linked),
      convertedSessions: converted,
      conversion: this.mode === 'live' && attributionVerified && sessions > 0 ? converted / sessions : null,
    }
  }
}

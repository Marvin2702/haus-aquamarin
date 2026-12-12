import { units, type Slug, type Trip, type Search, type Result, type Source } from '../lib/contract'
import {
  addDays,
  calculate,
  duration,
  guests,
  isSlug,
  Problem,
  record,
  slugs,
  validBase,
  validDate,
  windowAt,
} from './pricing'
import { recordedStay, recordedCalendar } from './fixtures'

export type Inventory = {
  source: Source
  preview: boolean
  availability: string
  calendar: string
  fetcher: typeof fetch
  now: () => Date
}

export function inventoryConfig(env = process.env, preview = env.PUBLIC_STAGING !== 'false'): Inventory {
  const local = preview && env.INVENTORY === 'fixture'
  const fixtureClock = local ? env.FIXTURE_NOW : undefined
  if (fixtureClock && !Number.isFinite(Date.parse(fixtureClock))) throw new Problem(503, 'invalid_clock')
  return {
    preview,
    source: local ? 'fixture' : 'live',
    availability: env.AVAILABILITY_URL || 'https://api.nordsee-buesum-fewo.de/availability',
    calendar: env.CALENDAR_URL || 'https://api.nordsee-buesum-fewo.de/calendar',
    fetcher: fetch,
    now: () => (fixtureClock ? new Date(fixtureClock) : new Date()),
  }
}

class Offline extends Error {}

// Server-side GET only. Never forward cookies, client-supplied headers or private criteria.
async function get(c: Inventory, type: 'availability' | 'calendar', params: Record<string, string>) {
  const url = new URL(c[type])
  const localMock = c.preview && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (
    (!localMock && url.origin !== 'https://api.nordsee-buesum-fewo.de') ||
    url.pathname !== '/' + type ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new Problem(503, 'invalid_endpoint')
  url.search = new URLSearchParams(params).toString()
  try {
    const response = await c.fetcher(url, {
      method: 'GET',
      redirect: 'error',
      signal: AbortSignal.timeout(7000),
      cache: 'no-store',
    })
    if (response.status >= 500) throw new Offline()
    if (!response.ok) throw new Problem(response.status === 429 ? 429 : 502, 'provider_error')
    const body = await response.text()
    if (body.length > 100_000) throw new Problem(502, 'invalid_provider_data')
    try {
      return JSON.parse(body) as unknown
    } catch {
      throw new Problem(502, 'invalid_provider_data')
    }
  } catch (error) {
    if (error instanceof Problem) throw error
    throw new Offline()
  }
}

const badData = () => new Problem(502, 'invalid_provider_data')
export function normalize(raw: unknown, trip: Trip, now: Date): Result[] {
  if (
    !record(raw) ||
    !record(raw.travel) ||
    raw.travel.arrival !== trip.arrival ||
    raw.travel.departure !== trip.departure ||
    raw.travel.guests !== guests(trip) ||
    !Array.isArray(raw.apartments)
  )
    throw badData()
  const rows: unknown[] = raw.apartments
  return slugs.map((slug): Result => {
    if (guests(trip) > units[slug].capacity) return { slug, status: 'capacity' }
    const matches = rows.filter((row) => record(row) && row.id === slug)
    const row = matches[0]
    if (matches.length !== 1 || !record(row)) return { slug, status: 'error' }
    switch (row.status) {
      case 'available':
        return validBase(row.baseCents) && row.currency === 'EUR'
          ? { slug, status: 'available', price: calculate(trip, row.baseCents, now) }
          : { slug, status: 'error' }
      case 'restriction':
      case 'capacity':
        return { slug, status: row.status }
      case 'unavailable':
        return { slug, status: 'occupied' }
      case 'minimum_stay':
        return typeof row.minimumNights === 'number' &&
          Number.isSafeInteger(row.minimumNights) &&
          row.minimumNights > duration(trip)
          ? { slug, status: 'minimum', minimum: row.minimumNights }
          : { slug, status: 'error' }
      default:
        return { slug, status: 'error' }
    }
  })
}

type Day = {
  date: string
  availability: 'available' | 'unavailable' | 'unknown'
  priceCents: number | null
  minimumNights: number | null
}
function readCalendar(raw: unknown, month: string, source: Source, apartment: Slug) {
  // The IONOS service also returns the legacy dailyBase schema without an occupancy.
  // Two-person totals were independently verified per unit in December and March. See docs/Kalender.md.
  if (
    !record(raw) ||
    raw.apartment !== apartment ||
    raw.month !== month ||
    raw.currency !== 'EUR' ||
    (raw.baseGuests !== 2 && !(raw.baseGuests === undefined && raw.priceBasis === 'dailyBase')) ||
    (raw.priceBasis !== undefined && raw.priceBasis !== 'dailyBase') ||
    !Array.isArray(raw.days) ||
    raw.days.length !== new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate()
  )
    throw badData()
  if (source === 'live' && (typeof raw.expiresAt !== 'string' || !(Date.parse(raw.expiresAt) > Date.now())))
    throw new Problem(503, 'expired_calendar')
  const days = raw.days.map((row: unknown, i: number): Day => {
    if (!record(row) || row.date !== addDays(month + '-01', i)) throw badData()
    const { availability, minimumNights } = row
    if (availability !== 'available' && availability !== 'unavailable' && availability !== 'unknown')
      throw badData()
    return {
      date: row.date,
      availability,
      priceCents:
        availability === 'available' && row.priceStatus === 'known' && validBase(row.priceCents)
          ? row.priceCents
          : null,
      minimumNights:
        typeof minimumNights === 'number' && Number.isSafeInteger(minimumNights) && minimumNights > 0
          ? minimumNights
          : null,
    }
  })
  return {
    apartment,
    currency: 'EUR',
    baseGuests: 2,
    source,
    month,
    days,
    ...(source === 'live' && typeof raw.expiresAt === 'string' ? { expiresAt: raw.expiresAt } : {}),
  }
}

export async function calendar(month: string, c: Inventory, fallback = true, apartment: Slug = 'saphir') {
  if (!isSlug(apartment)) throw new Problem(400, 'invalid_apartment')
  const current = windowAt(c.now()).today.slice(0, 7)
  const upper = new Date(current + '-01')
  upper.setUTCMonth(upper.getUTCMonth() + 18)
  if (!validDate(month + '-01') || month < current || month >= upper.toISOString().slice(0, 7))
    throw new Problem(400, 'invalid_month')
  if (c.source === 'live') {
    try {
      return readCalendar(await get(c, 'calendar', { apartment, month }), month, 'live', apartment)
    } catch (error) {
      if (!(error instanceof Offline) || !fallback || !c.preview) throw error
    }
  }
  if (!c.preview) throw new Problem(403, 'fixture_disabled')
  return readCalendar(recordedCalendar(month, apartment), month, 'fixture', apartment)
}

// A submit always passes its original source. No failover during final validation.
export async function search(trip: Trip, c: Inventory, original?: Source): Promise<Search> {
  let source = original ?? c.source
  const restricted = () =>
    slugs.map((slug): Result => ({ slug, status: guests(trip) > units[slug].capacity ? 'capacity' : 'late' }))
  if (guests(trip) > 5 || trip.arrival < windowAt(c.now()).earliest) return { source, results: restricted() }

  let raw: unknown
  if (source === 'live') {
    try {
      raw = await get(c, 'availability', {
        arrival: trip.arrival,
        departure: trip.departure,
        guests: String(guests(trip)),
      })
    } catch (error) {
      if (!(error instanceof Offline) || original || !c.preview) throw error
      source = 'fixture'
    }
  }
  if (source === 'fixture') {
    if (!c.preview) throw new Problem(403, 'fixture_disabled')
    raw = recordedStay(trip)
  }
  const now = c.now()
  if (trip.arrival < windowAt(now).earliest) return { source, results: restricted() }
  const results = normalize(raw, trip, now)
  // A generic restriction is not proof of a minimum. Query only restricted units
  // on the verified occupancy, never for a direct quote or a booking confirmation.
  if (!original && guests(trip) === 2) {
    await Promise.all(
      results
        .filter((item) => item.status === 'restriction')
        .map(async (item) => {
          try {
            const month = await calendar(trip.arrival.slice(0, 7), { ...c, source }, false, item.slug)
            const day = month.days.find((d) => d.date === trip.arrival)
            if (
              day?.availability === 'available' &&
              day.minimumNights &&
              day.minimumNights > duration(trip)
            ) {
              item.status = 'minimum'
              item.minimum = day.minimumNights
            }
          } catch {
            // Keep the original restriction when this particular calendar cannot confirm a minimum.
          }
        }),
    )
  }
  if (trip.arrival < windowAt(c.now()).earliest) return { source, results: restricted() }
  results.sort((a, b) => Number(b.status === 'available') - Number(a.status === 'available'))
  return { source, results }
}

import { units, limits, extrasCents, type Trip, type Price, type Slug } from '../lib/contract'

export const VERSION = 'HA-2026-12-12.1'
export const slugs = Object.keys(units) as Slug[]
export const isSlug = (x: unknown): x is Slug => typeof x === 'string' && Object.hasOwn(units, x)
export const record = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === 'object' && !Array.isArray(x)

export class Problem extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code)
  }
}

const DAY = 86_400_000
export function validDate(day: unknown): day is string {
  return (
    typeof day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    addDays(day, 0) === day
  )
}
export function addDays(day: string, n: number): string {
  return new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10)
}
export const duration = (trip: Trip) => (Date.parse(trip.departure) - Date.parse(trip.arrival)) / DAY
export const guests = (trip: Trip) => trip.adults + trip.teens + trip.children

// Compare the local wall clock, without assuming that a day in Berlin is always 24 h.
const berlin = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  fractionalSecondDigits: 3,
})
export function windowAt(now: Date) {
  const part = Object.fromEntries(berlin.formatToParts(now).map(({ type, value }) => [type, value]))
  const today = [part.year, part.month, part.day].join('-')
  const after = [part.hour, part.minute, part.second, part.fractionalSecond].join('') > '160000000'
  return { today, earliest: addDays(today, after ? 2 : 1) }
}

export function parseTrip(raw: unknown, now: Date): Trip {
  const invalid = new Problem(400, 'invalid_trip')
  if (
    !record(raw) ||
    !validDate(raw.arrival) ||
    !validDate(raw.departure) ||
    raw.arrival < windowAt(now).today ||
    raw.departure <= raw.arrival ||
    Object.keys(raw).length !== Object.keys(limits).length + 2
  )
    throw invalid
  for (const [key, limit] of Object.entries(limits)) {
    const n = raw[key]
    if (typeof n !== 'number' || !Number.isSafeInteger(n) || n < 0 || n > limit) throw invalid
  }
  const trip = raw as unknown as Trip
  if (
    !trip.adults ||
    trip.reduced + trip.exempt > trip.adults + trip.teens ||
    trip.linen > guests(trip) ||
    duration(trip) > 366
  )
    throw invalid
  return trip
}

// Verified horizon of the local tariff table, not a claimed end date of the statute.
// Sources and exceptional cases in docs/Preise.md. Do not retain eligibility reasons.
export function visitorTax(trip: Trip): number | null {
  const years = new Map<string, { standard: number; reduced: number }>()
  for (let date = trip.arrival; date <= trip.departure; date = addDays(date, 1)) {
    if (date < '2026-01-01' || date > '2027-01-07') return null
    const year = date.slice(0, 4)
    const md = date.slice(5)
    const high = md <= '01-07' || md >= '12-25' || (md >= '04-01' && md <= '10-31')
    const sums = years.get(year) ?? { standard: 0, reduced: 0 }
    sums.standard = Math.min(11200, sums.standard + (high ? 400 : 280))
    sums.reduced = Math.min(7840, sums.reduced + (high ? 280 : 200))
    years.set(year, sums)
  }
  const adults = trip.adults + trip.teens - trip.reduced - trip.exempt
  let cents = 0
  for (const { standard, reduced } of years.values()) cents += adults * standard + trip.reduced * reduced
  return cents
}

// The house endpoint returns the stay base including regular guest surcharges.
// Other charges belong here only while the upstream mapping excludes them.
export const validBase = (n: unknown): n is number =>
  typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= 1_000_000_000

export function calculate(trip: Trip, base: number, now: Date): Price {
  if (!validBase(base)) throw new Problem(502, 'invalid_price')
  const { today } = windowAt(now)
  const nights = duration(trip)
  const short = nights < 5 ? extrasCents.short : 0
  const dogs = (trip.dogs ? extrasCents.firstDog : 0) + (trip.dogs === 2 ? extrasCents.secondDog : 0)
  const linen = trip.linen * extrasCents.linen
  const towels = trip.towels * extrasCents.towels
  const cot = trip.cot * extrasCents.cot
  const chair = trip.chair * extrasCents.chair
  const stay = base + short + dogs + linen + towels + cot + chair
  const tax = visitorTax(trip)
  const total = tax === null ? null : stay + tax
  const cancelDate = addDays(trip.arrival, -30)
  const cancelRate = today <= cancelDate ? 0 : today < addDays(trip.arrival, -14) ? 50 : 90
  const cancelBasis = stay
  const cancelCost = Math.floor((cancelBasis * cancelRate + 50) / 100)
  const deposit = today >= cancelDate ? 0 : Math.min(stay, 5000)
  const balanceDate = today >= cancelDate ? today : cancelDate
  const depositDate = deposit && addDays(today, 7) < balanceDate ? addDays(today, 7) : balanceDate
  return {
    nights,
    base,
    short,
    dogs,
    linen,
    towels,
    cot,
    chair,
    stay,
    tax,
    total,
    deposit,
    depositDate,
    balance: stay - deposit,
    balanceDate,
    cancelDate,
    cancelRate,
    cancelCost,
    cancelBasis,
    version: VERSION,
  }
}

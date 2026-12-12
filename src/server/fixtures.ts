import type { Slug, Trip } from '../lib/contract'
import { guests, slugs, Problem } from './pricing'

// Captured IONOS projections, not generated rates. See docs/Preise.md.
// Cell order follows the original response, independent of the site's presentation order.
const order = ['saphir', 'rubin', 'opal', 'tuerkis', 'topas', 'bernstein', 'smaragd'] as const
const R = 'restriction',
  U = 'unavailable',
  C = 'capacity'
const minFive = { status: 'minimum_stay', minimumNights: 5 } as const
type Cell = number | typeof R | typeof U | typeof C | typeof minFive
const recorded: Record<string, [Cell, Cell, Cell, Cell, Cell, Cell, Cell]> = {
  // 09.12.2026 Playwright traces, reconfirmed 12.12.2026
  '2026-12-14/2026-12-17/2': [33000, 27600, R, 36000, R, R, 16500],
  '2026-12-29/2027-01-01/2': [R, R, U, U, R, R, U],
  '2026-12-27/2026-12-30/2': [R, R, R, 36000, R, R, R],
  // 12.12.2026 GET /availability
  '2026-12-29/2027-01-02/2': [minFive, U, U, U, minFive, minFive, U],
  '2026-12-14/2026-12-15/2': [R, R, R, R, R, R, R],
  '2026-12-14/2026-12-17/3': [37500, 33600, R, 40500, R, C, C],
  '2026-12-14/2026-12-17/4': [42000, 39600, R, 45000, R, C, C],
  '2026-12-14/2026-12-18/2': [44000, 36800, R, 48000, R, R, 22000],
  '2026-12-14/2026-12-19/2': [55000, 46000, 37500, 60000, 45000, 34500, 27500],
  '2027-03-15/2027-03-18/2': [R, R, R, R, R, R, R],
  '2027-03-15/2027-03-19/2': [R, R, R, 48000, R, R, R],
  '2027-03-15/2027-03-20/1': [60000, 46000, 37500, 60000, 45000, 34500, 34500],
  '2027-03-15/2027-03-20/2': [60000, 46000, 37500, 60000, 45000, 34500, 34500],
  '2027-03-15/2027-03-20/3': [67500, 56000, 45000, 67500, 52500, C, C],
  '2027-03-15/2027-03-20/4': [75000, 66000, 52500, 75000, 60000, C, C],
  '2027-03-15/2027-03-20/5': [C, C, C, C, 67500, C, C],
  '2027-03-15/2027-03-22/2': [84000, 64400, 52500, 84000, 63000, 48300, 48300],
}

export function recordedStay(trip: Trip) {
  const { arrival, departure } = trip
  const cells = recorded[[arrival, departure, guests(trip)].join('/')]
  if (!cells) throw new Problem(503, 'no_fixture')
  return {
    travel: { arrival, departure, guests: guests(trip) },
    apartments: slugs.map((id) => {
      const cell = cells[order.indexOf(id)]!
      if (typeof cell === 'object') return { id, ...cell }
      return typeof cell === 'number'
        ? { id, status: 'available', baseCents: cell, currency: 'EUR' }
        : { id, status: cell }
    }),
  }
}

// Publicly verified calendar reads on 12 December 2026. Each run stores
// [number of days, nightly cents or null for a closed night, minimum nights].
// Prices of closed nights are deliberately not published.
const recordedMonths: Record<string, Record<Slug, Array<[number, number | null, number]>>> = {
  '2026-12': {
    saphir: [
      [1, 10000, 2],
      [19, 11000, 2],
      [5, 12000, 5],
      [4, null, 5],
      [2, null, 2],
    ],
    rubin: [
      [18, 9200, 2],
      [1, 9300, 2],
      [1, 9200, 2],
      [3, 9200, 5],
      [1, 9500, 5],
      [2, 8500, 4],
      [2, 13500, 4],
      [1, 15500, 4],
      [2, null, 4],
    ],
    opal: [
      [19, 7500, 5],
      [6, null, 5],
      [2, 6500, 5],
      [1, 7000, 5],
      [1, 7000, 3],
      [2, null, 2],
    ],
    tuerkis: [
      [29, 12000, 2],
      [2, null, 2],
    ],
    topas: [
      [4, 9000, 5],
      [2, 9000, 2],
      [21, 9000, 5],
      [4, null, 5],
    ],
    bernstein: [
      [23, 6900, 5],
      [4, 7500, 5],
      [1, 5900, 5],
      [1, null, 5],
      [2, null, 2],
    ],
    smaragd: [
      [3, 5500, 3],
      [1, 5500, 2],
      [2, 8000, 2],
      [5, 5500, 3],
      [2, 7500, 2],
      [5, 5500, 3],
      [2, 7500, 2],
      [3, 6900, 5],
      [5, null, 5],
      [1, 13000, 1],
      [1, null, 3],
      [1, null, 2],
    ],
  },
  '2027-03': {
    saphir: [[31, 12000, 5]],
    rubin: [[31, 9200, 5]],
    opal: [[31, 7500, 5]],
    tuerkis: [[31, 12000, 4]],
    topas: [[31, 9000, 5]],
    bernstein: [[31, 6900, 5]],
    smaragd: [[31, 6900, 5]],
  },
}

export function recordedCalendar(month: string, apartment: Slug = 'saphir') {
  const entries = Object.hasOwn(recordedMonths, month) && recordedMonths[month]?.[apartment]
  if (!entries) throw new Problem(503, 'no_fixture')
  let day = 0
  const days = entries.flatMap(([count, priceCents, minimumNights]) =>
    Array.from({ length: count }, () => ({
      date: month + '-' + String(++day).padStart(2, '0'),
      availability: priceCents === null ? 'unavailable' : 'available',
      minimumNights,
      priceStatus: priceCents === null ? 'unknown' : 'known',
      priceCents,
    })),
  )
  return { apartment, month, currency: 'EUR', baseGuests: 2, days }
}

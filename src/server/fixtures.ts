import type { Trip } from '../lib/contract'
import { guests, slugs, Problem } from './pricing'

// Captured IONOS projections, not generated rates. See docs/Preise.md.
// Cell order follows the original response, independent of the site's presentation order.
const order = ['saphir', 'rubin', 'opal', 'tuerkis', 'topas', 'bernstein', 'smaragd'] as const
const R = 'restriction',
  U = 'unavailable',
  C = 'capacity'
type Cell = number | typeof R | typeof U | typeof C
const recorded: Record<string, [Cell, Cell, Cell, Cell, Cell, Cell, Cell]> = {
  // 09.12.2026 Playwright traces, reconfirmed 12.12.2026
  '2026-12-14/2026-12-17/2': [33000, 27600, R, 36000, R, R, 16500],
  '2026-12-29/2027-01-01/2': [R, R, U, U, R, R, U],
  '2026-12-27/2026-12-30/2': [R, R, R, 36000, R, R, R],
  // 12.12.2026 GET /availability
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
      return typeof cell === 'number'
        ? { id, status: 'available', baseCents: cell, currency: 'EUR' }
        : { id, status: cell }
    }),
  }
}

// Lossless run-length encoding of the two 31-day Saphir snapshots, 12.12.2026.
export function recordedCalendar(month: string) {
  if (month !== '2026-12' && month !== '2027-03') throw new Problem(503, 'no_fixture')
  const march = month === '2027-03'
  const days = Array.from({ length: 31 }, (_, i) => {
    const n = i + 1
    const priceCents = march
      ? 12000
      : n === 1
        ? 10000
        : n <= 20
          ? 11000
          : n <= 26
            ? 12000
            : n < 30
              ? 10000
              : n === 30
                ? 11500
                : 13000
    return {
      date: month + '-' + String(n).padStart(2, '0'),
      availability: !march && n >= 26 ? 'unavailable' : 'available',
      minimumNights: march || (n >= 21 && n <= 29) ? 5 : 2,
      priceStatus: 'known',
      priceCents,
    }
  })
  return { apartment: 'saphir', month, currency: 'EUR', baseGuests: 2, days }
}

import { calendar, search, type Inventory } from '../server/inventory'
import { isSlug, parseTrip, Problem, record } from '../server/pricing'
import type { Booking, Quote, Search } from './contract'
import { read } from './browser'

// Match the fixture server's business date. Only the offer expires in real time.
const fixtures: Inventory = {
  source: 'fixture',
  preview: true,
  now: () => new Date('2026-12-09T12:00:00+01:00'),
  availability: '',
  calendar: '',
  fetcher: async () => {
    throw Error('Offline preview')
  },
}

export const demoCalendar = (month: string) => calendar(month, fixtures, false)

async function confirmDemo(token: unknown, accepted: unknown): Promise<Booking> {
  const offer = read<Quote>('offer')
  if (!offer || offer.source !== 'fixture' || accepted !== true || offer.token !== token) throw Error('400')
  const { id, slug, trip, expires } = offer
  const result = (status: Booking['status']): Booking => ({ id, payment: 'unpaid', status })
  if (!(Date.parse(expires) > Date.now())) return result('expired')
  const { results } = await search(parseTrip(trip, fixtures.now()), fixtures, 'fixture')
  const latest = results.find((item) => item.slug === slug)
  if (!latest?.price || JSON.stringify(latest.price) !== JSON.stringify(offer.price))
    return result('unavailable')
  return result('simulated')
}

export async function demoPost(action: string, payload: unknown): Promise<Search | Quote | Booking> {
  if (!record(payload)) throw Error('400')
  if (action === 'booking') return confirmDemo(payload.token, payload.accepted)
  if (action !== 'search' && action !== 'quote') throw Error('404')
  try {
    const trip = parseTrip(payload.trip, fixtures.now())
    const data = await search(trip, fixtures)
    if (action === 'search') return data
    const slug = payload.slug
    if (!isSlug(slug)) throw Error('400')
    const price = data.results.find((item) => item.slug === slug)?.price
    if (!price) throw Error('409')
    return {
      slug,
      trip,
      price,
      source: 'fixture',
      id: 'DEMO-' + crypto.randomUUID(),
      token: crypto.randomUUID(),
      expires: new Date(Date.now() + 15 * 60_000).toISOString(),
    }
  } catch (error) {
    if (error instanceof Problem && error.code !== 'no_fixture') throw Error(String(error.status))
    throw error
  }
}

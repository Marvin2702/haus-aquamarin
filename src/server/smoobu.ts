import { createHash, createHmac, randomUUID } from 'node:crypto'
import { units, type Trip, type Quote, type Slug } from '../lib/contract'
import { guests, Problem, record, slugs, validBase, validDate } from './pricing'
import type { Guest } from './guest'

export type Keys = { key: string; secret: string; customer: number }
export type Pin = { account: string; channel: number; readChannel: number; unit: 'eur' | 'cent' }
export type Transfer = { recipient: string; iban: string }
export const sha = (v: string) => createHash('sha256').update(v).digest('hex')
const encode = (s: string) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
const unsafe = () => new Problem(503, 'provider_unverified')
export function apiKeys(env = process.env): Keys {
  const { SMOOBU_API_KEY: key, SMOOBU_API_SECRET: secret } = env
  const customer = Number(env.SMOOBU_CUSTOMER_ID)
  if (!key || !secret || !Number.isSafeInteger(customer) || customer <= 0) throw unsafe()
  return { key, secret, customer }
}
export function signature(
  keys: Keys,
  method: string,
  path: string,
  params: Record<string, string>,
  body: string,
  time: string,
  nonce: string,
) {
  const query = Object.keys(params)
    .sort()
    .map((k) => encode(k) + '=' + encode(params[k]))
    .join('&')
  const mac = createHmac('sha256', keys.secret)
    .update([method, path, query, time, nonce, sha(body), keys.key].join('\n'))
    .digest('base64')
  return {
    query,
    headers: {
      'X-API-Key': keys.key,
      'X-Signature': mac,
      'X-Nonce': nonce,
      'X-Timestamp': time,
      'Content-Type': 'application/json',
    },
  }
}
export function cents(value: unknown) {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 1e7 ||
    Math.abs(value * 100 - Math.round(value * 100)) > 0.000001
  )
    throw unsafe()
  return Math.round(value * 100)
}
const charges = ['base', 'short', 'dogs', 'linen', 'towels', 'cot', 'chair'] as const
const labels = {
  base: 'Unterkunft',
  short: 'Kurzreise',
  dogs: 'Hunde',
  linen: 'Bettwäsche',
  towels: 'Handtücher',
  cot: 'Babybett',
  chair: 'Hochstuhl',
}
export function elements(q: Quote) {
  const rows = charges
    .filter((k) => q.price[k] > 0)
    .map((k, i) => ({
      type: k === 'base' ? 'basePrice' : 'addon',
      name: labels[k],
      amount: q.price[k] / 100,
      quantity: 1,
      currencyCode: 'EUR',
      sortOrder: i + 1,
    }))
  if (
    rows.reduce((sum, r) => sum + cents(r.amount), 0) !== q.price.stay ||
    q.price.tax === null ||
    q.price.total !== q.price.stay + q.price.tax
  )
    throw unsafe()
  return rows
}
export function note(q: Quote) {
  const r = q.trip
  return [
    'HA-' + q.id,
    q.price.version,
    '18+ ' + r.adults,
    '16-17 ' + r.teens,
    '3-15 ' + r.children,
    '0-2 ' + r.infants,
    'Hunde ' + r.dogs,
    'Wäsche ' + r.linen,
    'Handtücher ' + r.towels,
    'Babybett ' + r.cot,
    'Hochstuhl ' + r.chair,
    'Kurabgabe separat EUR ' + (q.price.tax! / 100).toFixed(2),
  ].join(' | ')
}
export type Reservation = Record<string, unknown>
export function matches(q: Quote, r: Reservation, pin: Pin, emailHash: string) {
  const prices = r.priceElements
  return (
    r.type === 'reservation' &&
    r['is-blocked-booking'] === false &&
    r.notice === note(q) &&
    record(r.apartment) &&
    r.apartment.id === units[q.slug].id &&
    record(r.channel) &&
    r.channel.id === pin.readChannel &&
    r.channel.channel_id === pin.channel &&
    r.arrival === q.trip.arrival &&
    r.departure === q.trip.departure &&
    r.adults === q.trip.adults &&
    r.children === q.trip.teens + q.trip.children + q.trip.infants &&
    typeof r.email === 'string' &&
    sha(q.id + '/' + r.email.trim().toLowerCase()) === emailHash &&
    cents(r.price) === q.price.stay &&
    cents(r.prepayment ?? 0) === q.price.deposit &&
    (r['city-tax'] == null || r['city-tax'] === 0) &&
    Array.isArray(prices) &&
    prices.length === elements(q).length &&
    elements(q).every(
      (item) =>
        prices.filter(
          (row) =>
            record(row) &&
            row.name === item.name &&
            row.type === item.type &&
            row.currencyCode === 'EUR' &&
            row.quantity === 1 &&
            row.priceIncludedInId == null &&
            cents(row.amount) === cents(item.amount),
        ).length === 1,
    )
  )
}
export class Smoobu {
  constructor(
    private keys: Keys,
    private send: typeof fetch = fetch,
    private allowWrites = false,
  ) {}
  private async request(path: string, params: Record<string, string> = {}, payload?: object, expected = 200) {
    const body = payload ? JSON.stringify(payload) : ''
    const method = payload ? 'POST' : 'GET'
    const { query, headers } = signature(
      this.keys,
      method,
      path,
      params,
      body,
      new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
      randomUUID(),
    )
    const res = await this.send('https://login.smoobu.com' + path + (query ? '?' + query : ''), {
      method,
      headers,
      body: body || undefined,
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
      cache: 'no-store',
    })
    if (path === '/api/reservations' && method === 'POST' && res.status === 400) {
      // Only a documented rejection of Create Booking is conclusive. Never retain the message.
      const failure: unknown = await res.json()
      if (
        record(failure) &&
        !('id' in failure) &&
        failure.status === 400 &&
        failure.title === 'Bad Request' &&
        failure.detail === 'Failed validation' &&
        record(failure.validation_messages) &&
        typeof failure.validation_messages.error === 'string' &&
        failure.validation_messages.error.trim()
      ) {
        throw new Problem(400, 'reservation_rejected')
      }
    }
    if (res.status !== expected) throw new Problem(res.status === 429 ? 429 : 503, 'provider_response')
    const data: unknown = await res.json()
    if (!record(data)) throw unsafe()
    return data
  }
  async audit() {
    const me = await this.request('/api/me')
    if (me.id !== this.keys.customer) throw unsafe()
    const { apartments } = await this.request('/api/apartments')
    if (!Array.isArray(apartments)) throw unsafe()
    const ids = slugs.map((s) => {
      const { id, name } = units[s]
      const rows = apartments.filter((a) => record(a) && a.id === id)
      if (
        rows.length !== 1 ||
        typeof rows[0].name !== 'string' ||
        !rows[0].name.toLowerCase().includes(name.toLowerCase())
      )
        throw unsafe()
      return [id, rows[0].name]
    })
    const { addons } = await this.request('/api/addons')
    if (
      !Array.isArray(addons) ||
      addons.some(
        (a) =>
          !record(a) ||
          !Number.isSafeInteger(a.id) ||
          typeof a.optional !== 'boolean' ||
          typeof a.amount !== 'number' ||
          typeof a.usePercentage !== 'boolean' ||
          !Array.isArray(a.apartments),
      )
    )
      throw unsafe()
    const fees = addons
      .map((a) => [
        a.id,
        a.name,
        a.amount,
        a.optional,
        a.usePercentage,
        a.maxQuantity,
        a.calculationType,
        a.whereVisible,
        a.tax,
        [...a.apartments].sort(),
      ])
      .sort((a, b) => a[0] - b[0])
    return { account: sha(JSON.stringify([me.id, ids, fees])), apartments: ids.length, fees }
  }
  async verify(slug: Slug, trip: Trip, base: number, pin: Pin) {
    if ((await this.audit()).account !== pin.account) throw new Problem(503, 'configuration_changed')
    const id = units[slug].id
    const reply = await this.request(
      '/booking/checkApartmentAvailability',
      {},
      {
        arrivalDate: trip.arrival,
        departureDate: trip.departure,
        apartments: [id],
        customerId: this.keys.customer,
        guests: guests(trip),
      },
    )
    if (!Array.isArray(reply.availableApartments)) throw unsafe()
    if (!reply.availableApartments.includes(id)) throw new Problem(409, 'unavailable')
    const item = record(reply.prices) && reply.prices[id]
    if (
      !record(item) ||
      item.currency !== 'EUR' ||
      !validBase(base) ||
      (pin.unit === 'eur' ? cents(item.price) : item.price) !== base ||
      (record(reply.errorMessages) && reply.errorMessages[id])
    )
      throw new Problem(503, 'provider_price_mismatch')
  }
  async create(q: Quote, g: Guest, pin: Pin) {
    if (!this.allowWrites) throw unsafe()
    const data = await this.request(
      '/api/reservations',
      {},
      {
        arrivalDate: q.trip.arrival,
        departureDate: q.trip.departure,
        channelId: pin.channel,
        apartmentId: units[q.slug].id,
        firstName: g.firstName,
        lastName: g.lastName,
        email: g.email,
        phone: g.phone,
        language: g.language,
        country: g.country,
        address: { street: g.street, postalCode: g.postalCode, location: g.location },
        arrivalTime: g.arrivalTime,
        notice: note(q),
        adults: q.trip.adults,
        children: q.trip.teens + q.trip.children + q.trip.infants,
        price: q.price.stay / 100,
        priceStatus: 0,
        prepayment: q.price.deposit / 100,
        prepaymentStatus: 0,
        priceElements: elements(q),
      },
    )
    if (typeof data.id !== 'number' || !Number.isSafeInteger(data.id) || data.id < 1) throw unsafe()
    return data.id
  }
  async read(id: number) {
    if (!Number.isSafeInteger(id) || id < 1) throw unsafe()
    const result = await this.request('/api/reservations/' + id, { includePriceElements: 'true' })
    if (result.id !== id) throw unsafe()
    return result
  }
  async find(q: Quote) {
    const data = await this.request('/api/reservations', {
      apartmentId: String(units[q.slug].id),
      from: q.trip.arrival,
      to: q.trip.departure,
      showCancellation: 'true',
      page: '1',
      pageSize: '100',
    })
    if (!Array.isArray(data.bookings) || data.page_count !== 1 || data.total_items !== data.bookings.length)
      throw unsafe()
    if (
      data.bookings.some(
        (b) =>
          !record(b) ||
          typeof b.id !== 'number' ||
          !Number.isSafeInteger(b.id) ||
          !validDate(b.arrival) ||
          !validDate(b.departure) ||
          b.arrival >= b.departure,
      ) ||
      new Set(data.bookings.map((b) => b.id)).size !== data.bookings.length
    )
      throw unsafe()
    const rows = data.bookings.filter((r) => record(r) && r.notice === note(q))
    if (rows.length !== 1 || !Number.isSafeInteger(rows[0].id)) throw unsafe()
    const overlap = data.bookings.some(
      (b) =>
        !record(b) ||
        (b.id !== rows[0].id &&
          b.type !== 'cancellation' &&
          (typeof b.arrival !== 'string' ||
            typeof b.departure !== 'string' ||
            (b.arrival < q.trip.departure && b.departure > q.trip.arrival))),
    )
    if (overlap) throw unsafe()
    return Number(rows[0].id)
  }
  async confirm(id: number, subject: string, messageBody: string) {
    if (!this.allowWrites) throw unsafe()
    if (!Number.isSafeInteger(id) || id < 1) throw unsafe()
    const ack = await this.request(
      '/api/reservations/' + id + '/messages/send-message-to-guest',
      {},
      { subject, messageBody },
      201,
    )
    if (ack.status !== 201) throw unsafe()
  }
}

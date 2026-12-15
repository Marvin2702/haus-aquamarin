import raw from '../data/nightly.json'
import type { Lang, Slug, Trip } from './contract'
import { addDays, calculate, duration, guests, validBase, validDate, windowAt } from '../server/pricing'

// A dated public tariff is never a statement about occupancy. The only binding path
// uses a new server-side quote and a second check immediately before reservation.
type Tariff = [cents: number, minimum: number | null] | null
const data = raw as unknown as { asOf: string; months: Record<string, Record<Slug, Tariff[]>> }
export const asOf = data.asOf
export function priceStamp(lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, {
    timeZone: 'Europe/Berlin',
    dateStyle: 'short',
  }).format(new Date(asOf))
}
export async function snapshotCalendar(slug: Slug, month: string) {
  const entries = data.months[month]?.[slug]
  if (!Array.isArray(entries)) return null
  return {
    apartment: slug,
    baseGuests: 2 as const,
    currency: 'EUR' as const,
    month,
    asOf,
    days: entries.map((entry, i) => ({
      date: month + '-' + String(i + 1).padStart(2, '0'),
      priceCents: entry?.[0] ?? null,
      minimumNights: entry?.[1] ?? null,
      availability: 'unknown' as const,
    })),
  }
}
function rate(slug: Slug, date: string) {
  return data.months[date.slice(0, 7)]?.[slug]?.[Number(date.slice(8)) - 1]
}
// A published minimum may rule a stay out. It can never confirm availability.
export function shortOfMinimum(slug: Slug, trip: Trip) {
  if (guests(trip) !== 2 || !validDate(trip.arrival) || !validDate(trip.departure)) return
  const minimum = rate(slug, trip.arrival)?.[1]
  if (minimum && duration(trip) < minimum) return minimum
}
// Only call a rate typical if it covers a majority of priced nights and a full
// stay at that rate exists without a short-stay charge. Missing rates never count.
export function typicalRate(slug: Slug, now: Date) {
  const start = windowAt(now).earliest
  const prices = new Map<number, number>()
  const complete = new Set<number>()
  let priced = 0,
    streak = 0,
    previous: number | undefined
  for (let i = 364; i >= 0; i--) {
    const entry = rate(slug, addDays(start, i))
    if (!entry || !validBase(entry[0])) {
      streak = 0
      continue
    }
    const [cents, minimum] = entry
    priced++
    prices.set(cents, (prices.get(cents) ?? 0) + 1)
    streak = previous === cents ? streak + 1 : 1
    previous = cents
    if (streak >= Math.max(5, minimum ?? 0)) complete.add(cents)
  }
  for (const [cents, frequency] of prices) {
    if (frequency > priced / 2 && complete.has(cents)) return cents
  }
  return null
}
export function estimate(slug: Slug, r: Trip, now = new Date()) {
  if (
    !validDate(r.arrival) ||
    !validDate(r.departure) ||
    r.arrival < windowAt(now).earliest ||
    guests(r) !== 2 ||
    duration(r) < 1 ||
    duration(r) > 366
  )
    return null
  const first = rate(slug, r.arrival)
  if (!first || duration(r) < (first[1] ?? 0)) return null
  let base = 0
  for (let d = r.arrival; d < r.departure; d = addDays(d, 1)) {
    const cents = rate(slug, d)?.[0]
    if (!validBase(cents)) return null
    base += cents
  }
  return validBase(base) ? calculate(r, base, now) : null
}
export function rateCopy(lang: Lang) {
  return {
    de: {
      book: 'Jetzt buchen',
      typical: 'Meist',
      basis: 'pro Nacht · 2 Gäste',
      terms:
        'Preise je nach Termin. Bei 1 bis 4 Nächten einmalig 85 € zusätzlich. Kurabgabe und Extras separat.',
      stamp: 'Preisstand',
      estimate: 'Voraussichtlicher Preis',
      draft: 'Unverbindliche Anfrage an Iris',
      dates: 'Reisedaten wählen',
      all: 'Alle Wohnungen',
      noQuote: 'Den Preis für deine Reise kläre ich gern persönlich mit dir.',
      subtotal: 'Deine Reise',
      info: 'Grundpreis',
      send: 'Anfrage per E-Mail vorbereiten',
    },
    en: {
      book: 'Book now',
      typical: 'Usually',
      basis: 'per night · 2 guests',
      terms:
        'Typical base rate for 5 nights or more. Rates vary by date. Stays of 1–4 nights incur a one-off €85 supplement. Tourist tax and extras separate.',
      stamp: 'Prices as of',
      estimate: 'Estimated price',
      draft: 'Non-binding enquiry to Iris',
      dates: 'Choose dates',
      all: 'All apartments',
      noQuote: 'I’ll gladly check the price for your stay.',
      subtotal: 'Your stay',
      info: 'Base rate',
      send: 'Prepare email enquiry',
    },
    nl: {
      book: 'Nu boeken',
      typical: 'Meestal',
      basis: 'per nacht · 2 gasten',
      terms:
        'Gebruikelijke basisprijs vanaf 5 nachten. Prijzen verschillen per datum. Voor 1 tot 4 nachten geldt eenmalig € 85 toeslag. Toeristenbelasting en extra’s apart.',
      stamp: 'Prijspeil',
      estimate: 'Prijsindicatie',
      draft: 'Vrijblijvende aanvraag bij Iris',
      dates: 'Reisdata kiezen',
      all: 'Alle appartementen',
      noQuote: 'Ik kijk de prijs voor je reis graag na.',
      subtotal: 'Je verblijf',
      info: 'Basisprijs',
      send: 'E-mailaanvraag voorbereiden',
    },
    da: {
      book: 'Book nu',
      typical: 'Typisk',
      basis: 'pr. nat · 2 gæster',
      terms:
        'Typisk grundpris fra 5 nætter. Prisen varierer efter dato. Ved 1 til 4 nætter er der et engangstillæg på 85 €. Turistafgift og tilvalg kommer oveni.',
      stamp: 'Pris pr.',
      estimate: 'Anslået pris',
      draft: 'Uforpligtende forespørgsel til Iris',
      dates: 'Vælg datoer',
      all: 'Alle lejligheder',
      noQuote: 'Jeg tjekker gerne prisen for dit ophold.',
      subtotal: 'Dit ophold',
      info: 'Grundpris',
      send: 'Forbered forespørgsel via e-mail',
    },
  }[lang]
}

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
// Advertise only a rate that was present over a complete stay with no short-stay charge.
export function startingRate(slug: Slug, now: Date) {
  let best = Infinity
  let start = windowAt(now).earliest
  const end = addDays(start, 365)
  for (; start < end; start = addDays(start, 1)) {
    const entry = rate(slug, start)
    if (!entry || !validBase(entry[0]) || entry[0] >= best) continue
    const nights = Math.max(5, entry[1] ?? 0)
    if (nights > 366) continue
    let i = 1
    for (; i < nights; i++) if (rate(slug, addDays(start, i))?.[0] !== entry[0]) break
    if (i === nights) best = entry[0]
  }
  return Number.isFinite(best) ? best : null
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
      from: 'ab',
      basis: 'pro Nacht · 2 Gäste',
      terms:
        'Grundpreis bei längeren Aufenthalten ab 5 Nächten. Bei 1 bis 4 Nächten kommen einmalig 85 € dazu. Kurabgabe und Extras separat.',
      stamp: 'Preisstand',
      estimate: 'Voraussichtlicher Preis',
      ask: 'Ich prüfe für dich, ob die Wohnung frei ist, und bestätige dir den Preis persönlich.',
      draft: 'Unverbindliche Anfrage an Iris',
      change: 'Reisedaten ändern',
      show: 'Platz für deine Gruppe',
      dates: 'Reisedaten wählen',
      all: 'Alle Wohnungen',
      noQuote: 'Den Preis für deine Reise kläre ich gern persönlich mit dir.',
      subtotal: 'Deine Reise',
      info: 'Grundpreis',
      send: 'Anfrage per E-Mail vorbereiten',
    },
    en: {
      book: 'Book now',
      from: 'from',
      basis: 'per night · 2 guests',
      terms:
        'Base rate for longer stays of 5 nights or more. Stays of 1–4 nights incur a one-off €85 supplement. Tourist tax and extras separate.',
      stamp: 'Prices as of',
      estimate: 'Estimated price',
      ask: 'I’ll check availability for you and confirm your price personally.',
      draft: 'Non-binding enquiry to Iris',
      change: 'Change dates',
      show: 'Room for your group',
      dates: 'Choose dates',
      all: 'All apartments',
      noQuote: 'I’ll gladly check the price for your stay.',
      subtotal: 'Your stay',
      info: 'Base rate',
      send: 'Prepare email enquiry',
    },
    nl: {
      book: 'Nu boeken',
      from: 'vanaf',
      basis: 'per nacht · 2 gasten',
      terms:
        'Basisprijs voor langere verblijven vanaf 5 nachten. Voor 1 tot 4 nachten geldt eenmalig € 85 toeslag. Toeristenbelasting en extra’s apart.',
      stamp: 'Prijspeil',
      estimate: 'Prijsindicatie',
      ask: 'Ik kijk graag of de woning vrij is en bevestig je prijs persoonlijk.',
      draft: 'Vrijblijvende aanvraag bij Iris',
      change: 'Reisdata wijzigen',
      show: 'Plek voor je groep',
      dates: 'Reisdata kiezen',
      all: 'Alle appartementen',
      noQuote: 'Ik kijk de prijs voor je reis graag na.',
      subtotal: 'Je verblijf',
      info: 'Basisprijs',
      send: 'E-mailaanvraag voorbereiden',
    },
    da: {
      book: 'Book nu',
      from: 'fra',
      basis: 'pr. nat · 2 gæster',
      terms:
        'Grundpris ved længere ophold fra 5 nætter. Ved 1 til 4 nætter er der et engangstillæg på 85 €. Turistafgift og tilvalg kommer oveni.',
      stamp: 'Pris pr.',
      estimate: 'Anslået pris',
      ask: 'Jeg tjekker gerne, om lejligheden er ledig, og bekræfter prisen personligt.',
      draft: 'Uforpligtende forespørgsel til Iris',
      change: 'Ret datoer',
      show: 'Plads til jer',
      dates: 'Vælg datoer',
      all: 'Alle lejligheder',
      noQuote: 'Jeg tjekker gerne prisen for dit ophold.',
      subtotal: 'Dit ophold',
      info: 'Grundpris',
      send: 'Forbered forespørgsel via e-mail',
    },
  }[lang]
}

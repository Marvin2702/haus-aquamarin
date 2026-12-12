// Run with node --import tsx scripts/preisabgleich.mjs [--save] [YYYY-MM-DD ...]
// Only the public availability GET goes online. Quote comparisons use an in-memory replay.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { inventoryConfig, normalize } from '../src/server/inventory.ts'
import { Simulation } from '../src/server/simulation.ts'
import { addDays, guests, parseTrip, slugs, validDate, windowAt, VERSION } from '../src/server/pricing.ts'
import { policy } from '../src/lib/policy.ts'

const clock = new Date()
const { earliest, today } = windowAt(clock)
const starts = process.argv.slice(2).filter((arg) => arg !== '--save')
const selected = starts.length
  ? starts
  : ['2026-12-15', '2027-01-18', '2027-02-15'].filter((d) => d >= earliest)
assert(
  selected.length > 0 && selected.length <= 3 && selected.every((d) => validDate(d) && d >= earliest),
  'Bitte ein bis drei zukünftige Anreisetage im Format JJJJ-MM-TT angeben.',
)
const config = inventoryConfig({}, false)
assert.equal(config.availability, 'https://api.nordsee-buesum-fewo.de/availability')
const all = new Set()
const checks = []
const scenarios = [
  { nights: 5, dogs: 1 },
  { nights: 4, dogs: 1 },
  { nights: 3, dogs: 1 },
  { nights: 5, dogs: 2 },
  { nights: 5, dogs: 3, children: 1, infants: 1, linen: 3, towels: 3, cot: 1, chair: 1 },
]
const requests = new Map()
const fixed = {
  adults: 2,
  teens: 0,
  children: 0,
  infants: 0,
  linen: 0,
  towels: 0,
  cot: 0,
  chair: 0,
  reduced: 0,
  exempt: 0,
}
for (const arrival of selected) {
  for (const { nights, ...extras } of scenarios) {
    const departure = addDays(arrival, nights)
    const trip = parseTrip({ ...fixed, ...extras, arrival, departure }, clock)
    const query = new URLSearchParams({ arrival, departure, guests: String(guests(trip)) }).toString()
    if (!requests.has(query)) {
      if (requests.size) await pause(1200)
      const res = await fetch(config.availability + '?' + query, {
        method: 'GET',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok) throw Error('Hausdienst HTTP ' + res.status + ' für ' + query + ' · Prüfung beendet')
      const body = await res.text()
      assert(body.length < 100000)
      requests.set(query, {
        body,
        checkedAt: new Date().toISOString(),
        responseSha256: createHash('sha256').update(body).digest('hex'),
      })
    }
    const { body, checkedAt, responseSha256 } = requests.get(query)
    const raw = JSON.parse(body)
    const rows = normalize(raw, trip, clock)
    assert.equal(raw.apartments.length, slugs.length)
    const replay = new Simulation(
      {
        ...config,
        preview: true,
        now: () => clock,
        fetcher: async (url) => {
          if (String(url) === config.availability + '?' + query) return new Response(body)
          // No calendar lookup, no fallback on replay.
          return new Response(null, { status: 404 })
        },
      },
      ':memory:',
    )
    const results = []
    try {
      for (const { slug, status, minimum, price } of rows) {
        const source = raw.apartments.find((row) => row.id === slug)
        assert(
          source &&
            ['available', 'unavailable', 'minimum_stay', 'restriction', 'capacity'].includes(source.status),
        )
        assert.notEqual(status, 'error')
        const line = { slug, providerStatus: source.status, status, minimum }
        results.push(line)
        if (!price) {
          assert.notEqual(source.status, 'available')
          continue
        }
        assert.equal(source.currency, 'EUR')
        assert.equal(source.baseCents, price.base)
        const costs = policy.extrasCents
        const short = nights <= policy.shortStayMaxNights ? costs.short : 0
        const dogs = costs.firstDog + (trip.dogs - 1) * costs.secondDog
        const optional = ['linen', 'towels', 'cot', 'chair'].reduce(
          (sum, key) => sum + trip[key] * costs[key],
          0,
        )
        assert.equal(price.stay, source.baseCents + short + dogs + optional)
        assert.equal(price.deposit + price.balance, price.stay)
        assert.equal(price.cancelBasis, price.stay)
        assert.equal(price.total, price.tax === null ? null : price.stay + price.tax)
        assert.equal(price.tax === null, departure > policy.tax.through || arrival < policy.tax.from)
        const quote = await replay.offer(trip, slug)
        assert.deepEqual(quote.price, price)
        Object.assign(line, { baseCents: source.baseCents, price, localReplayQuoteMatches: true })
        if (trip.dogs === 1 && nights === 5) all.add(slug)
      }
    } finally {
      replay.close()
    }
    checks.push({ query, checkedAt, responseSha256, trip, results })
    const offers = rows.filter((r) => r.price).length
    console.log(
      query,
      trip.dogs +
        (trip.dogs === 1 ? ' Hund' : ' Hunde') +
        ' · ' +
        offers +
        (offers === 1 ? ' Angebot' : ' Angebote'),
    )
  }
}
const missing = slugs.filter((slug) => !all.has(slug))
const report = {
  policy: VERSION,
  businessDateBerlin: today,
  source: config.availability,
  method: 'GET',
  getCount: requests.size,
  scope:
    'Nur Bestand und Grundpreis aus dem Hausdienst. Preispositionen und Angebotsvergleich lokal mit derselben Antwort, alle Geldbeträge in Cent. Keine Smoobu-Buchung, Bestätigung oder Zahlung.',
  missingFiveNightOneDog: missing,
  checks,
}
if (process.argv.includes('--save')) {
  const name = 'preise-' + clock.toISOString().replaceAll(':', '-') + '.json'
  await writeFile(
    new URL('../docs/pruefung/' + name, import.meta.url),
    JSON.stringify(report, null, 2) + '\n',
    { flag: 'wx' },
  )
  console.log('docs/pruefung/' + name)
}
assert.deepEqual(
  missing,
  [],
  'Keine Preisprüfung für alle sieben Wohnungen mit fünf Nächten und einem Hund möglich.',
)
console.log('7/7 · Einzelbeträge, Zahlungsaufteilung und lokaler Angebotsvergleich stimmen.')

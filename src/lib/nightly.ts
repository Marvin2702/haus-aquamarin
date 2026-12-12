import type { Slug, Source } from './contract'
import { date, money, el, get, lang, shift, t } from './browser'
import { pages } from './routes'
import { snapshotCalendar } from './rates'

type Night = {
  date: string
  availability: 'available' | 'unavailable' | 'unknown'
  minimumNights: number | null
  priceCents: number | null
}

type Rates = {
  apartment: Slug
  month: string
  baseGuests: number
  source?: Source
  days: Night[]
  asOf?: string
  expiresAt?: string
}

const locale = lang === 'en' ? 'en-GB' : lang
const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
const compactMoney = new Intl.NumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
const stamp = new Intl.DateTimeFormat(locale, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Berlin',
})
const labels = {
  de: {
    basis: 'Pro Nacht für 2 Gäste · zzgl. Kurabgabe und Extras',
    short: '1–4 Nächte einmalig +85 €',
    stamp: 'Stand',
    stale: 'Verfügbarkeit auf Anfrage',
    missing: 'Keine Tagespreise für diesen Monat',
    closed: 'Nacht belegt',
    ask: 'Preis auf Anfrage',
    checkout: 'Abreise möglich',
    min: 'Mind.',
    unavailable: 'Belegte Nacht im Zeitraum. Bitte ändere die Reisedaten.',
  },
  en: {
    basis: 'Per night for 2 guests · plus visitor tax and extras',
    short: '1–4 nights +€85 once',
    stamp: 'As of',
    stale: 'Availability on request',
    missing: 'No nightly rates for this month',
    closed: 'Night unavailable',
    ask: 'Price on request',
    checkout: 'Check-out possible',
    min: 'Min.',
    unavailable: 'Your stay includes an unavailable night. Please adjust the dates.',
  },
  nl: {
    basis: 'Per nacht voor 2 gasten · excl. toeristenbelasting en extra’s',
    short: '1–4 nachten eenmalig +€ 85',
    stamp: 'Bijgewerkt',
    stale: 'Beschikbaarheid op aanvraag',
    missing: 'Geen nachtprijzen voor deze maand',
    closed: 'Nacht bezet',
    ask: 'Prijs op aanvraag',
    checkout: 'Vertrek mogelijk',
    min: 'Min.',
    unavailable: 'Een nacht in deze periode is bezet. Kies andere datums.',
  },
  da: {
    basis: 'Pr. nat for 2 gæster · ekskl. turistskat og tilvalg',
    short: '1–4 nætter +85 € én gang',
    stamp: 'Pr.',
    stale: 'Ledighed på forespørgsel',
    missing: 'Ingen døgnpriser for denne måned',
    closed: 'Optaget nat',
    ask: 'Pris på forespørgsel',
    checkout: 'Afrejse mulig',
    min: 'Min.',
    unavailable: 'En nat i denne periode er optaget. Vælg venligst andre datoer.',
  },
}[lang]
export const rateBasis = labels.basis + ' · ' + labels.short

// Coalesce simultaneous renders of the same view. A reopened month always gets
// a fresh read. The booking search still checks the exact party and full stay.
const pending = new Map<string, Promise<Rates | null>>()
async function readMonth(slug: Slug, month: string): Promise<Rates | null> {
  let data: Rates | null
  if (pages) data = await snapshotCalendar(slug, month)
  else {
    const result = await fetch('/api/calendar?' + new URLSearchParams({ apartment: slug, month }), {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!result.ok) return null
    data = await result.json()
  }
  if (
    !data ||
    data.apartment !== slug ||
    data.month !== month ||
    data.baseGuests !== 2 ||
    !Array.isArray(data.days)
  )
    return null
  if (
    !pages &&
    data.source !== 'fixture' &&
    !(data.source === 'live' && data.expiresAt && Date.parse(data.expiresAt) > Date.now())
  )
    return null
  if (pages && (!data.asOf || !Number.isFinite(Date.parse(data.asOf)))) return null
  return data
}
function getMonth(slug: Slug, month: string) {
  const key = slug + month
  const existing = pending.get(key)
  if (existing) return existing
  const response = readMonth(slug, month)
    .catch(() => null)
    .finally(() => pending.delete(key))
  pending.set(key, response)
  return response
}

function hint(data: Rates | null) {
  if (!data) return labels.missing
  if (pages && data.asOf) return labels.stamp + ' ' + stamp.format(new Date(data.asOf)) + ' · ' + labels.stale
  return data.source === 'fixture' ? t.fixture : ''
}

function paint(cell: HTMLButtonElement, day: Night | null, detail = false) {
  const blocked = day?.availability === 'unavailable'
  const cents = day?.priceCents
  const ready = !blocked && cents != null && Number.isSafeInteger(cents) && cents > 0
  const amount = ready ? compactMoney.format(cents / 100) + '€' : blocked ? '×' : '–'
  const label = ready ? money(cents) : blocked ? labels.closed : labels.ask
  const minimum = day?.minimumNights
  const full = [date(cell.dataset.day!), label]
  if (minimum && !blocked) full.push(t.minimum + ' ' + minimum + ' ' + (minimum === 1 ? t.night : t.nights))
  const line = full.join(' · ')
  cell.title = line
  cell.dataset.rate = blocked ? 'closed' : ready ? 'known' : 'unknown'
  get('small', cell).textContent = amount
  if (detail) {
    cell.disabled = !!blocked || cell.dataset.past === 'true'
    cell.setAttribute('aria-label', line)
  } else {
    cell.setAttribute('aria-label', cell.dataset.label + ' · ' + full.slice(1).join(' · '))
  }
}

export function popupRates(panel: HTMLDialogElement, slug: Slug) {
  panel.classList.add('priced-picker')
  const note = el('div', '', 'night-note')
  const source = el('span', '', 'night-source')
  const notice = el('div', '', 'night-notice')
  notice.setAttribute('role', 'status')
  note.append(el('div', rateBasis), source, notice)
  get('.month-stage', panel).before(note)
  let version = 0
  let notices = new Map<string, string>()
  const loaded = new Map<string, Rates>()
  let refresh: ReturnType<typeof setTimeout> | undefined
  let first = '',
    side = ''
  function close() {
    ++version
    loaded.clear()
    notices.clear()
    clearTimeout(refresh)
  }
  function night(iso: string) {
    const data = loaded.get(iso.slice(0, 7))
    if (!data || (!pages && data.expiresAt && Date.parse(data.expiresAt) <= Date.now())) return null
    return data.days[Number(iso.slice(-2)) - 1] ?? null
  }
  function blocked(iso: string) {
    return night(iso)?.availability === 'unavailable'
  }
  function closedRange(a: string, b: string) {
    for (const result of loaded.values()) {
      if (result.days.some((d) => d.date >= a && d.date < b && blocked(d.date))) return true
    }
    return false
  }
  function minimum(iso: string) {
    const n = night(iso)?.minimumNights
    return n && n > 1 ? labels.min + ' ' + n + ' ' + t.nights : ''
  }
  function feedback(iso = '') {
    const arrival = side === 'departure' && first && (!iso || iso > first) ? first : iso
    const text =
      arrival && blocked(arrival)
        ? labels.closed
        : arrival && iso > arrival && closedRange(arrival, iso)
          ? labels.unavailable
          : minimum(arrival)
    if (notice.textContent !== text) notice.textContent = text
  }
  function allows(iso: string, last: string) {
    const departing = side === 'departure' && (!first || iso > first)
    const a = departing ? first : iso
    const b = departing ? iso : last
    if (a && blocked(a)) {
      notice.textContent = labels.closed
      return false
    }
    if (a && b && a < b && closedRange(a, b)) {
      notice.textContent = labels.unavailable
      return false
    }
    return true
  }
  function show(cells: HTMLButtonElement[], arrival: string, mode: string) {
    clearTimeout(refresh)
    first = arrival
    side = mode
    const token = ++version
    const months = Array.from(new Set(cells.map((cell) => cell.dataset.day!.slice(0, 7))))
    notices = new Map()
    source.textContent = ''
    for (const cell of cells) {
      cell.dataset.label = cell.getAttribute('aria-label')!
      cell.append(el('small', '…'))
    }
    feedback()
    function apply(month: string, data: Rates | null) {
      if (token !== version) return
      if (data) loaded.set(month, data)
      else loaded.delete(month)
      notices.set(
        month,
        !data && months.length > 1
          ? monthTitle.format(new Date(month + '-01T00:00:00Z')) + ' · ' + hint(data)
          : hint(data),
      )
      source.textContent = Array.from(new Set(notices.values())).filter(Boolean).join(' · ')
      for (const cell of cells) {
        const iso = cell.dataset.day!
        if (!iso.startsWith(month)) continue
        const day = night(iso)
        paint(cell, day)
        const leave = mode === 'departure' && (!arrival || (iso > arrival && !closedRange(arrival, iso)))
        const occupied = day?.availability === 'unavailable'
        if (occupied && leave) {
          cell.title += ' · ' + labels.checkout
          cell.setAttribute('aria-label', cell.title)
        }
        if (!cell.disabled)
          cell.setAttribute(
            'aria-disabled',
            String(
              (occupied && !leave) ||
                (mode === 'departure' && !!arrival && iso > arrival && closedRange(arrival, iso)),
            ),
          )
      }
      feedback()
      const expiries = Array.from(loaded.values()).flatMap((m) =>
        !pages && m.expiresAt ? [Date.parse(m.expiresAt)] : [],
      )
      if (expiries.length) {
        clearTimeout(refresh)
        refresh = setTimeout(
          () => {
            if (!panel.open || token !== version) return
            for (const [key, value] of loaded) {
              if (value.expiresAt && Date.parse(value.expiresAt) <= Date.now()) {
                loaded.delete(key)
                if (months.includes(key)) apply(key, null)
              }
            }
          },
          Math.min(...expiries) - Date.now() + 50,
        )
      }
    }
    for (const month of months) {
      const cached = loaded.get(month)
      if (cached && (pages || !cached.expiresAt || Date.parse(cached.expiresAt) > Date.now()))
        apply(month, cached)
      else void getMonth(slug, month).then((result) => apply(month, result))
    }
  }
  return { show, feedback, allows, close }
}

export function installNightCalendar(
  calendar: HTMLDetailsElement,
  slug: Slug,
  form: HTMLFormElement,
  from: HTMLInputElement,
  today: string,
) {
  const month = get<HTMLInputElement>('input', calendar)
  const out = get('[data-rates]', calendar)
  const note = get('[role=status]', calendar)
  const prev = get<HTMLButtonElement>('[data-night-prev]', calendar)
  const next = get<HTMLButtonElement>('[data-night-next]', calendar)
  const heading = get('[data-night-title]', calendar)
  get('[data-basis]', calendar).textContent = rateBasis
  let version = 0,
    loading = ''
  let refresh: ReturnType<typeof setTimeout> | undefined
  function move(offset: number) {
    const d = new Date((month.value || today.slice(0, 7)) + '-01T00:00:00Z')
    d.setUTCMonth(d.getUTCMonth() + offset)
    return d.toISOString().slice(0, 7)
  }
  function page(offset: number) {
    month.value = move(offset)
    void show()
  }
  prev.onclick = () => page(-1)
  next.onclick = () => page(1)
  async function show() {
    const value = month.value
    if (loading === value && value) return
    const token = ++version
    clearTimeout(refresh)
    out.replaceChildren()
    if (!/^\d{4}-(0[1-9]|1[012])$/.test(value)) {
      loading = ''
      note.textContent = ''
      return
    }
    loading = value
    note.textContent = t.checking
    heading.textContent = monthTitle.format(new Date(value + '-01T00:00:00Z'))
    prev.disabled = value <= month.min
    next.disabled = value >= month.max
    const result = await getMonth(slug, value)
    if (token !== version) return
    note.textContent = hint(result)
    if (!result) {
      loading = ''
      const retry = document.createElement('button')
      retry.type = 'button'
      retry.className = 'under'
      retry.textContent = t.retry
      retry.onclick = () => void show()
      out.append(retry)
      return
    }
    const grid = el('div', '', 'night-grid')
    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
    for (let i = 0; i < 7; i++)
      grid.append(el('b', weekday.format(new Date(shift('2026-01-05', i))).slice(0, 2)))
    const offset = (new Date(value + '-01').getUTCDay() + 6) % 7
    for (let i = 0; i < offset; i++) grid.append(el('span'))
    for (const day of result.days) {
      const cell = document.createElement('button')
      cell.type = 'button'
      cell.className = 'day'
      cell.dataset.day = day.date
      cell.dataset.past = String(day.date < today && result.source !== 'fixture')
      cell.append(el('span', String(Number(day.date.slice(-2)))), el('small'))
      paint(cell, day, true)
      cell.onclick = () => {
        const to = get<HTMLInputElement>('[name=departure]', form)
        if (from.value && to.value > from.value) {
          // Keep the committed stay intact until the visitor chooses both dates.
          form.dataset.draftArrival = day.date
        } else {
          from.value = day.date
          to.value = ''
          from.dispatchEvent(new Event('input', { bubbles: true }))
        }
        get<HTMLButtonElement>('[data-open-date=departure]', form).click()
      }
      grid.append(cell)
    }
    out.append(grid)
    if (!pages && result.expiresAt)
      refresh = setTimeout(
        () => {
          if (version === token && calendar.open) {
            loading = ''
            void show()
          }
        },
        Date.parse(result.expiresAt) - Date.now() + 50,
      )
  }
  function open() {
    month.value ||= (from.value || today).slice(0, 7)
    void show()
  }
  if (month.type === 'month' && typeof month.showPicker === 'function') {
    calendar.classList.add('native-month')
    month.onclick = () => {
      try {
        month.showPicker()
      } catch {
        /* The browser can still provide its own picker. */
      }
    }
  }
  month.min = today.slice(0, 7)
  const upper = new Date(month.min + '-01T00:00:00Z')
  upper.setUTCMonth(upper.getUTCMonth() + 17)
  month.max = upper.toISOString().slice(0, 7)
  month.oninput = month.onchange = () => void show()
  calendar.ontoggle = () => {
    if (calendar.open) open()
    else {
      ++version
      loading = ''
      clearTimeout(refresh)
    }
  }
  if (calendar.open) open()
}

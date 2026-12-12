import { installDatePicker } from './date-picker'
import { limits, units, type Result, type Search, type Slug, type Trip, type Source } from './contract'
import { url, staging, pages, direct } from './routes'
import {
  t,
  lang,
  read,
  save,
  money,
  date,
  range,
  group,
  button,
  link,
  post,
  el,
  event,
  get,
  shift,
  sum,
  lines,
} from './browser'
const form = get<HTMLFormElement>('#search')
const field = (key: string) => form.elements.namedItem(key) as HTMLInputElement
for (const key of ['infants', 'dogs'] as const) {
  const fieldSelect = form.querySelector<HTMLSelectElement>('[name=' + key + ']')!
  const number = document.createElement('input')
  number.type = 'number'
  number.min = '0'
  number.max = '999'
  number.inputMode = 'numeric'
  number.required = true
  number.hidden = true
  number.disabled = true
  number.setAttribute('aria-label', t[key])
  fieldSelect.after(number)
  function expand(value: string) {
    number.id = fieldSelect.id
    fieldSelect.removeAttribute('id')
    fieldSelect.removeAttribute('name')
    fieldSelect.disabled = fieldSelect.hidden = true
    number.name = key
    number.disabled = number.hidden = false
    number.value = value
  }
  fieldSelect.onchange = () => {
    if (fieldSelect.value === 'more') {
      expand('6')
      number.focus()
      number.select()
    }
  }
  if ((read<Trip>('trip')?.[key] ?? 0) > 5) expand('0')
}
const slug = form.dataset.unit as Slug | undefined
const dlg = get<HTMLDialogElement>('#party')
const results = get('#results'),
  report = get('#report'),
  alt = get('#alternatives')
const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-slug]'))
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date())
const from = field('arrival'),
  to = field('departure')
if (pages || !staging) from.min = today
let automatic: ReturnType<typeof setTimeout> | undefined
function values(): Trip {
  return Object.fromEntries(
    [...new FormData(form)].map(([k, v]) => [k, k === 'arrival' || k === 'departure' ? v : Number(v)]),
  ) as unknown as Trip
}
let current = read<Trip>('trip')
let seq = 0,
  controller: AbortController | undefined
function sync() {
  const r = values()
  get('[data-guests]').textContent = group(r)
  for (const k of ['arrival', 'departure'] as const)
    get('[data-date=' + k + ']').textContent = r[k] ? date(r[k]) : t.pick
  if (document.activeElement !== to) {
    const min = from.value ? shift(from.value, 1) : ''
    if (to.min !== min) to.min = min
  }
}
function fill(r: Trip) {
  for (const [k, v] of Object.entries(r)) if (field(k)) field(k).value = String(v)
  sync()
}
function visible() {
  if (current) fill(current)
  else sync()
  if (current?.arrival && current.departure) void run(false)
}
function reset() {
  clearTimeout(automatic)
  ++seq
  controller?.abort()
  report.replaceChildren()
  alt.replaceChildren()
  get('[data-invalid]').textContent = ''
  for (const node of cards) {
    get('[data-price]', node).replaceChildren()
    node.querySelector('[data-summary]')?.replaceChildren()
    delete node.dataset.status
  }
}
function persist(r: Trip) {
  if (JSON.stringify(r) !== JSON.stringify(read('trip'))) {
    save('selection', null)
    save('offer', null)
  }
  current = r
  save('trip', r)
}
function valid(r: Trip) {
  return r.reduced + r.exempt <= r.adults + r.teens && r.linen <= r.adults + r.teens + r.children
}
const stepButtons = Array.from(dlg.querySelectorAll<HTMLButtonElement>('[data-step]'))
function updateCounters() {
  for (const button of stepButtons) {
    const key = button.dataset.countKey as keyof typeof limits
    const value = Number(field(key).value)
    button.disabled =
      Number(button.dataset.step) < 0 ? value <= (key === 'adults' ? 1 : 0) : value >= limits[key]
  }
}
for (const btn of stepButtons) {
  const key = btn.dataset.countKey as keyof typeof limits
  btn.onclick = () => {
    const entry = field(key)
    const value = Number(entry.value) + Number(btn.dataset.step)
    if (value < (key === 'adults' ? 1 : 0) || value > limits[key]) return
    const more = entry instanceof HTMLSelectElement && value === 6 && (key === 'infants' || key === 'dogs')
    entry.value = more ? 'more' : String(value)
    entry.dispatchEvent(new Event('change', { bubbles: true }))
    if (more) btn.focus({ preventScroll: true })
    get('[data-party-count]', dlg).textContent = t[key] + ' · ' + value
  }
}
dlg.addEventListener('change', updateCounters)
dlg.addEventListener('input', updateCounters)
let before: Trip
get('#group').onclick = () => {
  clearTimeout(automatic)
  before = values()
  dlg.returnValue = ''
  updateCounters()
  dlg.showModal()
  get('.party-options', dlg).scrollTop = 0
}
dlg.onclose = () => {
  if (dlg.returnValue !== 'ok') {
    fill(before)
    if (!report.textContent) schedule()
  }
  get('#party-warning').textContent = ''
}
get('#apply').onclick = () => {
  for (const key of ['infants', 'dogs']) if (!field(key).reportValidity()) return
  const r = values()
  if (!valid(r)) {
    get('#party-warning').textContent = t.invalid
    return
  }
  dlg.close('ok')
  sync()
  reset()
  persist(r)
  if (slug && r.arrival && r.departure && form.checkValidity()) void run(true)
  else schedule()
}
function schedule() {
  clearTimeout(automatic)
  if (!dlg.open && from.value && to.value > from.value && form.checkValidity())
    automatic = setTimeout(() => void run(false, true), 450)
}
for (const input of [from, to]) {
  input.oninput = () => {
    reset()
    if (input === from && from.value && to.value <= from.value) to.value = ''
    sync()
    persist(values())
    schedule()
  }
}
installDatePicker(form, from, to, today, (arrival, departure) => {
  reset()
  from.value = arrival
  to.value = departure
  sync()
  persist(values())
  if (arrival && departure) void run(false, true)
})
form.onsubmit = (e) => {
  e.preventDefault()
  if (dlg.open) {
    get('#apply').click()
    return
  }
  void run(true)
}
function choose(r: Trip) {
  fill(r)
  void run(true)
}
async function suggest(r: Trip, id: number, source: Source, only?: Result) {
  const n = (Date.parse(r.departure) - Date.parse(r.arrival)) / 86400000
  const target = only?.slug || slug
  const minimum = Number(alt.dataset.minimum) || 0
  const trials = only
    ? [[0, 5]]
    : [
        ...(minimum > n ? [[0, minimum]] : []),
        [-2, n],
        [2, n],
        ...(n < 5 && minimum !== 5 ? [[0, 5]] : []),
        [7, n],
        [-7, n],
      ]
  const out = only ? get('[data-fifth]', get('[data-slug="' + target + '"]')) : alt
  out.replaceChildren(el('p', t.checking))
  let failed = false
  for (const [offset, len] of trials) {
    const arrival = shift(r.arrival, offset)
    if (source === 'live' && arrival < today) continue
    const next = { ...r, arrival, departure: shift(arrival, len) }
    if (seq !== id) return
    try {
      const res = await post<Search>('search', { trip: next }, controller?.signal)
      if (seq !== id) return
      if (res.source !== source) continue
      const match = res.results.find(
        (x) => (!target || target === x.slug) && x.status === 'available' && x.price,
      )
      if (!match?.price) continue
      const p = match.price,
        old = only?.price?.total
      let label = t.alternate
      if (old != null && p.total !== null && p.total < old) label = t.cheaper + ' · −' + money(old - p.total)
      else if (old != null && p.total !== null && p.total > old) label += ' · +' + money(p.total - old)
      let change = offset
        ? (offset < 0 ? t.earlier : t.later).replace('{n}', String(Math.abs(offset)))
        : t.sameCheckIn
      const newYearsEve = r.arrival.slice(0, 4) + '-12-31'
      if (r.departure > newYearsEve && next.departure < newYearsEve) change += ' · ' + t.beforeNY
      const item = el('div', '', 'suggest')
      item.append(
        el('strong', label),
        el('span', change, 'fine'),
        el('span', units[match.slug].name + ' · ' + range(next)),
        sum(p),
        button(t.accept, () => choose(next), 'btn'),
      )
      out.replaceChildren(item)
      return
    } catch {
      failed = true
    }
  }
  if (seq === id) {
    out.replaceChildren(el('p', failed ? t.error : t.noAlt))
  }
}
function card(node: HTMLElement, x: Result, r: Trip, id: number, source: Source) {
  const box = get('[data-price]', node)
  node.dataset.status = x.status
  const p = x.price
  if (x.status !== 'available' || !p) {
    if (!slug)
      box.append(el('p', t[x.status] + (x.minimum ? ' · ' + x.minimum + ' ' + t.nights : ''), 'notice'))
    if (x.status === 'request' || x.status === 'late') {
      const request = link(t.inquire, url(lang, 'contact'))
      request.onclick = () => {
        save('selection', { slug: x.slug, trip: r, source })
        save('offer', null)
        event('select')
      }
      box.append(request)
    }
    return
  }
  const info = el('details')
  info.append(el('summary', t.breakdown), lines(p, r, true), link(t.terms, url(lang, 'terms')))
  if (slug) info.setAttribute('open', '')
  const summary = node.querySelector('[data-summary]') ?? box
  summary.append(sum(p))
  box.append(info)
  if (p.nights === 4) {
    const fifth = el('div')
    fifth.dataset.fifth = ''
    fifth.append(button(t.compare5, () => void suggest(r, id, source, x)))
    box.append(fifth)
  }
  if (slug) box.append(button(t.extras, () => get('#options').click()))
  const review = staging || (direct && source === 'live' && p.total !== null)
  const go = link(review ? t.review : t.inquire, url(lang, review ? 'checkout' : 'contact'), 'btn')
  go.onclick = (e) => {
    if (!save('selection', { slug: x.slug, trip: r, price: p, source })) {
      e.preventDefault()
      box.append(el('p', t.saveError, 'notice'), link(t.contact, url(lang, 'contact')))
      return
    }
    save('offer', null)
    if (direct) save('direct-offer', null)
    event('select')
  }
  box.append(go)
}
function showEnquiries(r: Trip) {
  const [book, note] = {
    de: [
      'Zur Buchungsseite ↗',
      'Für Live-Preise den Zeitraum dort erneut wählen. Für eine Anfrage übernehmen wir deine Angaben.',
    ],
    en: [
      'Open booking site ↗',
      'Select your dates again there to see live prices. Enquiries keep your travel details.',
    ],
    nl: [
      'Naar de boekingssite ↗',
      'Kies daar opnieuw je reisdata voor actuele prijzen. Bij een aanvraag nemen we je gegevens over.',
    ],
    da: [
      'Åbn booking ↗',
      'Vælg datoerne igen dér for at se aktuelle priser. Ved forespørgsler følger rejsedata med.',
    ],
  }[lang]
  const fits = (node: HTMLElement) =>
    units[node.dataset.slug as Slug].capacity >= r.adults + r.teens + r.children
  const matching = cards.filter(fits)
  const bookLink = link(book, 'https://www.nordsee-buesum-fewo.de/')
  report.classList.add('external-booking')
  report.replaceChildren(
    el('strong', range(r) + ' · ' + group(r)),
    el('span', matching.length ? note : t.capacity, 'fine'),
    matching.length ? bookLink : link(t.contact, url(lang, 'contact')),
  )
  for (const node of [...matching, ...cards.filter((n) => !fits(n))]) {
    if (!slug) node.parentElement!.append(node)
    const box = get('[data-price]', node)
    if (!fits(node)) {
      node.dataset.status = 'capacity'
      box.append(el('p', t.capacity, 'notice'))
      continue
    }
    const request = link(t.inquire, url(lang, 'contact'), 'btn')
    request.onclick = (e) => {
      if (!save('selection', { slug: node.dataset.slug, trip: r })) {
        e.preventDefault()
        box.replaceChildren(el('p', t.saveError, 'notice'), link(t.contact, url(lang, 'contact')))
      }
    }
    box.append(request)
  }
}
async function run(interactive: boolean, userAction = interactive) {
  reset()
  const r = values()
  if (!r.arrival || r.arrival < from.min || r.departure <= r.arrival || !valid(r)) {
    get('[data-invalid]').textContent = t.invalid
    return
  }
  persist(r)
  const id = seq
  if (interactive) {
    results.focus({ preventScroll: true })
    if (slug || form.getBoundingClientRect().bottom < 0) results.scrollIntoView({ block: 'start' })
  }
  document.body.classList.toggle('with-dogs', r.dogs > 0)
  if (pages) {
    showEnquiries(r)
    return
  }
  controller = new AbortController()
  const timer = setTimeout(() => {
    if (id === seq) controller?.abort()
  }, 25000)
  report.textContent = t.checking
  if (userAction) event('search')
  try {
    const { source, results: records } = await post<Search>('search', { trip: r }, controller.signal)
    if (id !== seq) return
    const shown = records.filter((x) => !slug || slug === x.slug)
    const available = shown.filter((x) => x.status === 'available' && x.price)
    const fail = shown.some((x) => x.status === 'error')
    const order = (x: Result) => (x.status === 'available' ? 0 : 1)
    const title = slug
      ? units[slug].name +
        ' · ' +
        t[shown[0]?.status ?? 'error'] +
        (shown[0]?.minimum ? ' · ' + shown[0].minimum + ' ' + t.nights : '')
      : available.length
        ? available.length + ' / ' + shown.length + ' · ' + t.available
        : fail
          ? t.error
          : t.none
    report.replaceChildren(
      el('strong', title),
      el('span', range(r) + ' · ' + group(r)),
      ...(direct && source === 'live' ? [] : [el('span', t[source], 'fine')]),
      button(t.change, () => {
        form.scrollIntoView({ block: 'center' })
        from.focus({ preventScroll: true })
      }),
    )
    if (slug && !available.length) report.append(link(t.comparison, url(lang, 'apartments') + '#results'))
    for (const x of shown.sort((a, b) => order(a) - order(b))) {
      const node = cards.find((n) => n.dataset.slug === x.slug)
      if (!node) continue
      if (!slug) node.parentElement!.append(node)
      card(node, x, r, id, source)
    }
    if (available.length) {
      if (userAction) event('available')
    } else if (!fail && shown.some((x) => x.status !== 'capacity' && x.status !== 'request')) {
      alt.dataset.minimum = String(shown.find((x) => x.status === 'minimum')?.minimum || 0)
      await suggest(r, id, source)
    }
  } catch (e) {
    if (id === seq)
      report.replaceChildren(
        el('strong', e instanceof Error && e.message === '400' ? t.invalid : t.error),
        button(t.retry, () => void run(true)),
      )
  } finally {
    clearTimeout(timer)
  }
}
document.querySelectorAll<HTMLElement>('[data-layout]').forEach(
  (btn) =>
    (btn.onclick = () => {
      document
        .querySelectorAll<HTMLElement>('[data-layout]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
      get('.cards').classList.toggle('list', btn.dataset.layout === 'list')
    }),
)
visible()
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    current = read<Trip>('trip')
    visible()
  }
})
const calendar = get<HTMLDetailsElement>('#calendar')
if (calendar) {
  const month = get<HTMLInputElement>('input', calendar),
    out = get('[role=status]', calendar)
  let version = 0
  async function loadMonth(value: string) {
    const resp = await fetch('/api/calendar?apartment=saphir&month=' + encodeURIComponent(value))
    if (!resp.ok) throw Error()
    return resp.json()
  }
  let loading = ''
  async function show() {
    if (!/^\d{4}-(0[1-9]|1[012])$/.test(month.value)) {
      ++version
      loading = ''
      out.replaceChildren()
      return
    }
    if (loading === month.value) return
    loading = month.value
    const token = ++version
    out.textContent = t.checking
    try {
      const cal = await loadMonth(month.value)
      if (token !== version) return
      out.replaceChildren(el('p', t[cal.source as Source]))
      const grid = el('div', '', 'days')
      for (const d of cal.days) {
        const available = d.availability === 'available' && d.priceCents != null
        const b = button(
          date(d.date) +
            ' · ' +
            (available ? money(d.priceCents) : '—') +
            (d.minimumNights ? ' · ' + t.minimum + ' ' + d.minimumNights : ''),
          () => {
            from.value = d.date
            from.dispatchEvent(new Event('input'))
            to.focus()
          },
          'day',
        )
        b.disabled = !available || (cal.source === 'live' && d.date < today)
        grid.append(b)
      }
      out.append(grid)
    } catch {
      if (token === version) {
        loading = ''
        out.textContent = t.error
      }
    }
  }
  function openCalendar() {
    // toggle is asynchronous and may arrive after the visitor picked a month.
    month.value ||= (from.value || today).slice(0, 7)
    void show()
  }
  calendar.ontoggle = () => {
    if (calendar.open) openCalendar()
  }
  // The native details element can be opened before this module finishes loading.
  if (calendar.open) openCalendar()
  month.oninput = month.onchange = () => void show()
}

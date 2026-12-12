import { installNightCalendar } from './nightly'
import { estimate, rateCopy, priceStamp } from './rates'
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
  if (arrival && departure) void run(Boolean(slug), true)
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
  box.append(extrasLink())
  const review = staging || (direct && source === 'live' && p.total !== null)
  const go = link(labels.book, url(lang, review ? 'checkout' : 'contact'), 'btn')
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
  if (!review) box.append(el('small', labels.draft, 'rate-disclaimer'))
}
const labels = rateCopy(lang)
function focusResults() {
  results.focus({ preventScroll: true })
  results.scrollIntoView({
    block: 'start',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
function changeDates() {
  form.scrollIntoView({ block: 'center', behavior: 'instant' })
  get<HTMLButtonElement>('[data-open-date=arrival]', form).click()
}
function extrasLink() {
  const trigger = button(t.extras, () => {}, 'under extras-shortcut')
  trigger.dataset.openExtras = ''
  return trigger
}
function compareOverview(r: Trip, hasDates: boolean) {
  if (slug || !pages) return
  const panel = el('section', '', 'compare-table')
  panel.setAttribute('aria-label', t.comparison)
  const heading = el('div', '', 'compare-title')
  heading.append(el('h2', t.comparison), link(t.view, '#wohnungen'))
  panel.append(heading)
  const groupSize = r.adults + r.teens + r.children
  if (!cards.some((card) => units[card.dataset.slug as Slug].capacity >= groupSize)) return
  for (const node of cards) {
    const key = node.dataset.slug as Slug
    const u = units[key]
    if (u.capacity < groupSize) continue
    const quote = hasDates ? estimate(key, r) : null
    const row = button(
      '',
      () => {
        node.tabIndex = -1
        node.focus({ preventScroll: true })
        node.scrollIntoView({
          block: 'start',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        })
      },
      'compare-row',
    )
    row.dataset.compareUnit = key
    const img = document.createElement('img')
    img.src = get<HTMLImageElement>('.photo img', node).src
    img.alt = ''
    img.width = 66
    img.height = 50
    const name = el('span')
    const facts = Array.from(node.querySelectorAll('.facts li'), (n) =>
      n.textContent?.trim().replace(/\s+/g, ' '),
    )
    const floor = get('.tile-features .outdoor', node).dataset.floor
    name.append(el('strong', u.name), el('small', [facts[0], facts[1], floor].filter(Boolean).join(' · ')))
    const price = el('span', '', 'compare-price')
    const amount = quote
      ? money(quote.total ?? quote.stay)
      : hasDates
        ? t.request
        : get('[data-start-rate] strong', node).textContent!
    price.append(el('strong', amount))
    if (quote) price.append(el('small', quote.total == null ? t.plus : t.incl))
    else if (!hasDates) price.append(el('small', labels.basis))
    const arrow = el('span', '↓', 'compare-arrow')
    arrow.setAttribute('aria-hidden', 'true')
    row.append(img, name, price, arrow)
    panel.append(row)
  }
  panel.append(
    el(
      'small',
      (hasDates ? labels.estimate + ' · ' : labels.terms + ' ') + labels.stamp + ' ' + priceStamp(lang),
    ),
  )
  alt.replaceChildren(panel)
}
function showEnquiries(r: Trip, hasDates = true) {
  const fits = (node: HTMLElement) =>
    units[node.dataset.slug as Slug].capacity >= r.adults + r.teens + r.children
  const matching = cards.filter(fits)
  const summary = el(
    'strong',
    slug ? units[slug].name : labels.show + ' · ' + matching.length + ' / ' + cards.length,
  )
  summary.dataset.compared = ''
  report.replaceChildren(
    summary,
    el('span', hasDates ? range(r) + ' · ' + group(r) : group(r)),
    button(hasDates ? labels.change : labels.dates, changeDates),
    el('span', matching.length ? labels.ask : t.capacity, 'fine'),
  )
  if (slug) report.append(link(t.comparison, url(lang, 'apartments') + '#results'))
  for (const node of [...matching, ...cards.filter((n) => !fits(n))]) {
    if (!slug) node.parentElement!.append(node)
    const key = node.dataset.slug as Slug
    const box = get('[data-price]', node)
    if (!fits(node)) {
      node.dataset.status = 'capacity'
      box.append(
        el('p', t.capacity, 'notice'),
        button(t.change, () => get('#group').click()),
      )
      continue
    }
    if (!hasDates) continue
    node.dataset.status = 'request'
    const price = estimate(key, r)
    if (price) {
      const summary = node.querySelector('[data-summary]') ?? box
      const amount = sum(price)
      amount.dataset.estimate = ''
      summary.append(el('p', labels.estimate, 'price-kind'), amount)
      const details = el('details')
      details.append(
        el('summary', t.breakdown),
        lines(price, r),
        el('p', labels.stamp + ' ' + priceStamp(lang), 'fine'),
      )
      box.append(details)
    } else box.append(el('p', labels.noQuote, 'fine'))
    const request = link(labels.book, url(lang, 'contact'), 'btn')
    request.setAttribute('aria-label', labels.book + ' · ' + units[key].name)
    request.onclick = (e) => {
      if (!save('selection', { slug: key, trip: r })) {
        e.preventDefault()
        box.replaceChildren(el('p', t.saveError, 'notice'), link(t.contact, url(lang, 'contact')))
      }
    }
    box.append(extrasLink(), request, el('small', labels.draft, 'rate-disclaimer'))
  }
}
form.addEventListener('compare', () => {
  reset()
  const r = values()
  persist(r)
  showEnquiries(r, false)
  compareOverview(r, false)
  focusResults()
})
async function run(interactive: boolean, userAction = interactive) {
  reset()
  const r = values()
  if (!r.arrival || r.arrival < from.min || r.departure <= r.arrival || !valid(r)) {
    get('[data-invalid]').textContent = t.invalid
    return
  }
  persist(r)
  const id = seq
  if (interactive && !pages) focusResults()
  document.body.classList.toggle('with-dogs', r.dogs > 0)
  if (pages) {
    showEnquiries(r)
    if (interactive) {
      compareOverview(r, true)
      focusResults()
    }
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
      button(t.change, changeDates),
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
if (slug && location.hash === '#buchen-' + slug && !from.value) requestAnimationFrame(changeDates)
window.addEventListener('pageshow', (e) => {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!e.persisted && nav?.type !== 'back_forward') return
  // Form history is restored after pageshow. Reconcile from the current travel party,
  // including changes in the checkout, only after the browser has finished restoring.
  setTimeout(() => {
    current = read<Trip>('trip')
    if (
      current &&
      Object.keys(current).some((key) => String(current![key as keyof Trip]) !== field(key)?.value)
    ) {
      reset()
      visible()
    } else if (e.persisted && current?.arrival && current.departure) void run(false)
  }, 0)
})
const calendar = get<HTMLDetailsElement>('#calendar')
if (calendar && slug) installNightCalendar(calendar, slug, form, from, today)

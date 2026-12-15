import { installNightCalendar } from './nightly'
import { installHomeOptions } from './home-options'
import { estimate, rateCopy, priceStamp, shortOfMinimum } from './rates'
import { installDatePicker } from './date-picker'
import { limits, units, type Result, type Search, type Slug, type Trip, type Source } from './contract'
import { url, staging, pages, direct } from './routes'
import {
  t,
  lang,
  read,
  save,
  sameTrip,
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
const forward = get('.booking-strip').dataset.forward
const reviewing = forward === 'checkout' || forward === 'contact'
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
const cards = Array.from(
  document.querySelectorAll<HTMLElement>('.unit[data-slug], .apartment-tile[data-slug]'),
)
let refreshAlternatives: (() => void) | undefined
const homeOptions = installHomeOptions(() => refreshAlternatives?.())
const updateHomes = homeOptions?.update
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
  if (reviewing) {
    // Never let an old itinerary be submitted alongside newly edited search fields.
    const changed = Boolean(current?.arrival && current.departure && !sameTrip(current, r))
    form.toggleAttribute('data-edited', changed)
    for (const content of document.querySelectorAll<HTMLElement>(
      '#review, #direct:not([data-submitted]), #inquiry.with-trip, #contact.with-trip',
    )) {
      content.inert = changed
      content.hidden = changed
    }
    if (changed) {
      report.textContent = {
        de: 'Bitte prüfe die Verfügbarkeit für deine geänderte Reise.',
        en: 'Please check availability for your updated trip.',
        nl: 'Controleer de beschikbaarheid voor je gewijzigde reis.',
        da: 'Tjek ledigheden for din ændrede rejse.',
      }[lang]
    } else report.replaceChildren()
  }
  if (!report.textContent) updateHomes?.(r)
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
  if (!forward && current?.arrival && current.departure) void run(false)
}
function reset() {
  clearTimeout(automatic)
  ++seq
  controller?.abort()
  report.replaceChildren()
  refreshAlternatives = undefined
  alt.replaceChildren()
  get('[data-invalid]').textContent = ''
  for (const node of cards) {
    get('[data-price]', node).replaceChildren()
    node.querySelector('[data-summary]')?.replaceChildren()
    delete node.dataset.status
  }
}
function persist(r: Trip, submitted = false) {
  // Keep edits local on reading and checkout pages until the guest explicitly searches.
  if (forward && !submitted) return
  if (!sameTrip(r, read<Trip>('trip'))) {
    save('selection', null)
    save('offer', null)
    save('direct-offer', null)
  }
  current = r
  return save('trip', r)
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
  reset()
  sync()
  persist(r)
  if (slug && r.arrival && r.departure && form.checkValidity()) void run(true)
  else schedule()
}
function schedule() {
  clearTimeout(automatic)
  if (forward) return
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
  if (!forward && arrival && departure) void run(Boolean(slug), true)
})
form.onsubmit = (e) => {
  e.preventDefault()
  if (dlg.open) {
    get('#apply').click()
    return
  }
  void run(true)
}
// A second booking link further down an information page must use the visible dates too.
if (forward) {
  const initial = values()
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-start-trip]')) {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return
      const r = values()
      if (sameTrip(r, current ?? initial)) return
      if (!r.arrival || !r.departure) {
        // The linked calendar must open with this party, including after clearing a stay.
        if (!persist(r, true)) {
          e.preventDefault()
          get('[data-invalid]').textContent = t.saveError
          form.scrollIntoView({ block: 'center' })
        }
        return
      }
      e.preventDefault()
      form.requestSubmit()
    })
  }
}
function choose(r: Trip) {
  fill(r)
  void run(true)
}
type AlternativeScope = {
  minimum: number
  cache: Map<string, Promise<Search>>
  current: () => boolean
}
async function suggest(r: Trip, id: number, source: Source, only?: Result, scope?: AlternativeScope) {
  const n = (Date.parse(r.departure) - Date.parse(r.arrival)) / 86400000
  const target = only?.slug || slug
  const minimum = scope?.minimum ?? 0
  const active = () => seq === id && (!scope || scope.current())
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
    if (!active()) return
    const key = arrival + '/' + next.departure
    try {
      let request = scope?.cache.get(key)
      if (!request) {
        const timeout = AbortSignal.timeout(18000)
        const signal = controller ? AbortSignal.any([controller.signal, timeout]) : timeout
        request = post<Search>('search', { trip: next }, signal)
        scope?.cache.set(key, request)
      }
      const res = await request
      if (!active()) return
      if (res.source !== source) continue
      const match = res.results.find(
        (x) =>
          x.status === 'available' &&
          x.price &&
          (target ? target === x.slug : !homeOptions || homeOptions.matches(x.slug)),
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
      scope?.cache.delete(key)
      if (!active()) return
      failed = true
    }
  }
  if (active()) {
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
function showEnquiries(r: Trip) {
  const results = cards.map<Result>((node) => {
    const key = node.dataset.slug as Slug
    if (units[key].capacity < r.adults + r.teens + r.children) return { slug: key, status: 'capacity' }
    const minimum = shortOfMinimum(key, r)
    if (minimum) return { slug: key, status: 'minimum', minimum }
    return { slug: key, status: 'request', price: estimate(key, r) ?? undefined }
  })
  const summary = el('strong', slug ? units[slug].name : '')
  summary.dataset.compared = ''
  if (!slug) summary.dataset.overall = ''
  report.replaceChildren(summary, el('span', range(r) + ' · ' + group(r), 'result-trip'))
  if (!slug && results.every((x) => x.status === 'capacity')) report.append(el('span', t.capacity, 'fine'))
  if (slug) report.append(link(t.comparison, url(lang, 'comparison')))
  updateHomes?.(r, results)
  // Suggest an extension only if a dated tariff covers the whole stay.
  refreshAlternatives = () => {
    alt.replaceChildren()
    const selected = results.filter((x) => !homeOptions || homeOptions.matches(x.slug))
    if (!selected.length || selected.some((x) => !x.minimum)) return
    const hint = el('div', '', 'stay-extension')
    const nights = selected.map((x) => x.minimum!)
    const minimum = Math.min(...nights)
    hint.append(el('strong', t.minimum))
    // The shortest permitted stay and the stay that fits the most homes can differ.
    for (const n of new Set([minimum, Math.max(...nights)])) {
      const next = { ...r, departure: shift(r.arrival, n) }
      const priced = selected.filter((x) => estimate(x.slug, next))
      if (!priced.length) continue
      const count = priced.length === 1 ? units[priced[0].slug].name : priced.length + ' ' + t.apartments
      const useDates = button('', () => choose(next), 'stay-option')
      useDates.append(
        el('span', n + ' ' + t.nights + ' · ' + count),
        el('span', t.departure + ' ' + date(next.departure)),
      )
      hint.append(useDates)
    }
    if (hint.childElementCount === 1) hint.append(el('span', minimum + ' ' + t.nights))
    alt.append(hint)
  }
  refreshAlternatives()
  for (const [index, node] of cards.entries()) {
    const { slug: key, status, price, minimum } = results[index]
    const box = get('[data-price]', node)
    node.dataset.status = status
    if (status === 'capacity' || status === 'minimum') {
      if (!slug || !minimum)
        box.append(el('p', minimum ? t.minimum + ' · ' + minimum + ' ' + t.nights : t.capacity, 'notice'))
      continue
    }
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
    } else {
      box.append(el('p', labels.noQuote, 'fine'))
    }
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
async function run(interactive: boolean, userAction = interactive) {
  reset()
  const r = values()
  if (!r.arrival || r.arrival < from.min || r.departure <= r.arrival || !valid(r)) {
    get('[data-invalid]').textContent = t.invalid
    return
  }
  if (forward) {
    const selection = reviewing ? read<{ slug: Slug; trip: Trip }>('selection') : null
    const target =
      selection && Object.hasOwn(units, selection.slug) && sameTrip(selection.trip, current)
        ? selection.slug
        : 'apartments'
    if (!persist(r, true)) {
      get('[data-invalid]').textContent = t.saveError
      return
    }
    location.assign(url(lang, target) + (target === 'apartments' ? '#reise' : '#reise-preis'))
    return
  }
  persist(r)
  const id = seq
  if (interactive && !pages) focusResults()
  document.body.classList.toggle('with-dogs', r.dogs > 0)
  if (pages) {
    showEnquiries(r)
    if (interactive) focusResults()
    return
  }
  controller = new AbortController()
  const timer = setTimeout(() => {
    if (id === seq) controller?.abort()
  }, 25000)
  report.textContent = t.checking
  updateHomes?.(r, 'pending')
  if (userAction) event('search')
  try {
    const { source, results: records } = await post<Search>('search', { trip: r }, controller.signal)
    if (id !== seq) return
    const shown = records.filter((x) => !slug || slug === x.slug)
    const available = shown.filter((x) => x.status === 'available' && x.price)
    const fail = shown.some((x) => x.status === 'error')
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
    const heading = el('strong', title)
    if (!slug) heading.dataset.overall = title
    report.replaceChildren(
      heading,
      el('span', range(r) + ' · ' + group(r), 'result-trip'),
      ...(direct && source === 'live' ? [] : [el('span', t[source], 'fine')]),
    )
    updateHomes?.(r, shown)
    if (slug && !available.length) report.append(link(t.comparison, url(lang, 'comparison')))
    for (const x of shown) {
      const node = cards.find((n) => n.dataset.slug === x.slug)
      if (!node) continue
      card(node, x, r, id, source)
    }
    // Reuse pending and completed date checks for this trip, even across filter changes.
    const cache = new Map<string, Promise<Search>>()
    let revision = 0
    const matches = (x: Result) => !homeOptions || homeOptions.matches(x.slug)
    const checkAlternatives = () => {
      const version = ++revision
      const chosen = shown.filter(matches)
      if (
        available.some(matches) ||
        chosen.some((x) => x.status === 'error') ||
        !chosen.some((x) => x.status !== 'capacity' && x.status !== 'request')
      ) {
        alt.replaceChildren()
        return
      }
      const minimum = chosen.find((x) => x.status === 'minimum')?.minimum ?? 0
      return suggest(r, id, source, undefined, { minimum, cache, current: () => revision === version })
    }
    refreshAlternatives = () => void checkAlternatives()
    if (userAction && available.some(matches)) event('available')
    await checkAlternatives()
  } catch (e) {
    if (id === seq) {
      updateHomes?.(r, 'error')
      report.replaceChildren(
        el('strong', e instanceof Error && e.message === '400' ? t.invalid : t.error),
        button(t.retry, () => void run(true)),
      )
    }
  } finally {
    clearTimeout(timer)
  }
}
visible()
document.addEventListener('trip-updated', () => {
  current = read<Trip>('trip')
  visible()
})
if (!forward && location.hash === (slug ? '#buchen-' + slug : '#reise') && (!from.value || !to.value)) {
  requestAnimationFrame(() => {
    if (!from.value) changeDates()
    else get<HTMLButtonElement>('[data-open-date=departure]', form).click()
  })
}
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
    } else if (!forward && e.persisted && current?.arrival && current.departure) void run(false)
  }, 0)
})
const calendar = get<HTMLDetailsElement>('#calendar')
if (calendar && slug) installNightCalendar(calendar, slug, form, from, today)

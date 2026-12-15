import { type Quote, type Trip, units } from './contract'
import { bookingCopy } from './booking-copy'
import {
  sameTrip,
  lang,
  post,
  el,
  link,
  read,
  save,
  money,
  t,
  range,
  party,
  sum,
  lines,
  button,
  event,
} from './browser'
import { url, direct } from './routes'
import { checkoutExtras, storeQuote } from './checkout-extras'

type Outcome = {
  id: string
  status:
    | 'pending'
    | 'rejected'
    | 'declined'
    | 'confirmed'
    | 'cancelled'
    | 'review'
    | 'expired'
    | 'unavailable'
    | 'changed'
    | 'offered'
  payment: 'open' | 'partial' | 'paid' | 'unknown'
  notification: string
  quote?: Quote
}
const b = bookingCopy(lang)
const call = <T>(action: string, data: object) =>
  post<T>('direct', { action, data }, AbortSignal.timeout(85000))
const host = document.getElementById('direct')
if (host && direct) void start(host)

async function start(root: HTMLElement) {
  const selection = read<Quote>('selection')
  const match = (q: Pick<Quote, 'slug' | 'trip'>) =>
    q.slug === read<Quote>('selection')?.slug &&
    sameTrip(q.trip, read<Trip>('trip')) &&
    sameTrip(q.trip, read<Quote>('selection')?.trip)
  const fallback = () => root.replaceChildren(link(t.view, url(lang, 'apartments'), 'btn'))
  const fail = (msg: string) =>
    root.replaceChildren(el('p', msg, 'notice'), link(t.inquire, url(lang, 'contact'), 'btn'))
  let current: Quote
  function submitted(value: boolean) {
    // The global search may change during an asynchronous submit or status check.
    // Hide a superseded form, never the reference of a request already sent.
    root.toggleAttribute('data-submitted', value)
    const hide = !value && !!document.querySelector('#search[data-edited]')
    root.hidden = hide
    root.inert = hide
  }
  function showStatus(q: Quote, heading: HTMLElement) {
    submitted(true)
    const stay = el('p', units[q.slug].name + ' · ' + range(q.trip))
    stay.dataset.bookingStay = ''
    root.replaceChildren(heading, stay, el('strong', 'HA-' + q.id))
    if (!match(q)) {
      root.append(
        el(
          'p',
          {
            de: 'Dieser Status gehört zu deiner vorherigen Reise. Deine neue Suche ändert den Vorgang nicht.',
            en: 'This status is for your previous trip. Your new search does not change it.',
            nl: 'Deze status hoort bij je vorige reis. Je nieuwe zoekopdracht verandert daar niets aan.',
            da: 'Denne status gælder din tidligere rejse. Din nye søgning ændrer ikke på den.',
          }[lang],
          'fine',
        ),
      )
    }
  }
  function pending(q: Quote) {
    showStatus(q, el('p', b.pending, 'notice'))
    root.append(
      button(b.check, () => void update(q), 'btn'),
      link(t.contact, url(lang, 'contact')),
    )
  }
  async function update(q: Quote) {
    showStatus(q, el('p', t.checking))
    try {
      const answer = await call<Outcome>('status', { token: q.token })
      display(q, answer)
    } catch {
      pending(q)
    }
  }
  function display(q: Quote, a: Outcome, old?: FormData) {
    if (q.id !== a.id) return pending(q)
    if (a.status === 'offered' && a.quote) {
      save('direct-sent', null)
      return draw(a.quote)
    }
    if (a.status === 'declined') {
      save('direct-sent', null)
      save('direct-offer', null)
      return fail(b.declined)
    }
    if (a.status === 'pending' || a.status === 'rejected' || a.status === 'review' || a.status === 'offered')
      return pending(q)
    if (a.status === 'changed' && a.quote) {
      if (!save('direct-offer', a.quote)) return fail(t.saveError)
      save('direct-sent', null)
      draw(a.quote, q, old)
      return
    }
    if (a.status === 'expired' || a.status === 'unavailable') {
      save('direct-sent', null)
      save('direct-offer', null)
      return fail(a.status === 'expired' ? t.expired : t.unavailable)
    }
    if (a.status !== 'confirmed' && a.status !== 'cancelled') return pending(q)
    if (a.status === 'confirmed' && a.quote) q = { ...a.quote, token: q.token }
    if (save('direct-complete', q)) save('direct-sent', null)
    showStatus(q, el('h2', b[a.status]))
    if (a.status === 'confirmed') {
      root.append(sum(q.price), el('p', b[a.payment]), lines(q.price, q.trip, false))
      if (a.notification !== 'accepted') root.append(el('p', b.mailPending, 'notice'))
    }
    root.append(
      button(b.check, () => void update(q)),
      link(t.contact, url(lang, 'contact')),
    )
    root.scrollIntoView()
  }
  function draw(q: Quote, prior?: Quote, old?: FormData) {
    submitted(false)
    if (!match(q)) return fallback()
    if (q.source !== 'live' || q.price.total === null || q.price.tax === null) return fail(b.unpriced)
    current = q
    root.replaceChildren(el('h2', units[q.slug].name), el('p', b.method))
    if (prior) {
      root.append(
        el('p', t.changed, 'notice'),
        el(
          'p',
          b.previous + ' · ' + money(prior.price.total ?? prior.price.stay) + ' · ' + prior.price.version,
        ),
      )
      root.append(lines(prior.price, prior.trip, true))
      if (prior.price.total !== null && q.price.total !== prior.price.total)
        root.append(el('strong', 'Δ ' + money(q.price.total - prior.price.total)))
    }
    const form = document.createElement('form')
    form.method = 'dialog'
    const fields = {
      firstName: 'given-name',
      lastName: 'family-name',
      email: 'email',
      phone: 'tel',
      street: 'street-address',
      postalCode: 'postal-code',
      location: 'address-level2',
      country: 'country-name',
      arrivalTime: 'off',
    }
    for (const k of Object.keys(fields) as (keyof typeof fields)[]) {
      const label = document.createElement('label')
      label.textContent = b[k]
      const input = document.createElement('input')
      input.type = k === 'email' ? 'email' : k === 'phone' ? 'tel' : k === 'arrivalTime' ? 'time' : 'text'
      input.name = k
      input.setAttribute('autocomplete', fields[k])
      input.maxLength = k === 'email' ? 254 : k === 'phone' ? 40 : 100
      if (k === 'phone') input.minLength = 5
      input.required = true
      input.value = String(old?.get(k) || '')
      label.append(input)
      form.append(label)
    }
    const privacy = link(t.privacy, url(lang, 'privacy'))
    privacy.target = '_blank'
    privacy.rel = 'noopener'
    const extras = checkoutExtras(
      q,
      (trip) => {
        const fields = new FormData(form)
        void offer({ slug: q.slug, trip }, fields)
      },
      fallback,
    )
    form.append(
      privacy,
      el('h3', units[q.slug].name + ' · Büsum'),
      el('p', range(q.trip)),
      el('p', party(q.trip)),
      sum(q.price),
      lines(q.price, q.trip, true),
      extras,
    )
    const terms = link(t.terms + ' · ' + q.price.version, url(lang, 'terms'))
    terms.target = '_blank'
    terms.rel = 'noopener'
    const ok = document.createElement('input')
    ok.type = 'checkbox'
    ok.required = true
    const label = el('label', b.consent, 'agreement')
    label.prepend(ok)
    const submit = button(b.order, () => {}, 'btn')
    submit.type = 'submit'
    form.append(terms, el('p', t.expiry + ' ' + new Date(q.expires).toLocaleTimeString(lang)), label, submit)
    root.append(form)
    if (prior) root.scrollIntoView()
    form.onsubmit = async (e) => {
      e.preventDefault()
      if (root.hidden || root.inert || submit.disabled || current !== q || !ok.checked) return
      if (!match(q)) return fallback()
      if (Date.parse(q.expires) <= Date.now()) return fail(t.expired)
      const data = new FormData(form)
      const guest = { ...Object.fromEntries(data), language: lang }
      if (!save('direct-sent', q)) return fail(t.saveError)
      submit.disabled = true
      showStatus(q, el('p', t.checking))
      try {
        const res = await call<Outcome>('submit', {
          token: q.token,
          version: q.price.version,
          accepted: true,
          guest,
          session: read('metrics'),
        })
        display(q, res, data)
      } catch (err) {
        if (err instanceof Error && err.message === 'incomplete_price') {
          save('direct-sent', null)
          return fail(b.unpriced)
        }
        if (err instanceof Error && err.message === '422') {
          save('direct-sent', null)
          draw(q, undefined, data)
          root.prepend(el('p', t.invalid, 'notice'))
        } else pending(q)
      }
    }
  }
  const sent = read<Quote>('direct-sent')
  if (sent) return update(sent)
  if (!selection || !match(selection)) return fallback()
  const complete = read<Quote>('direct-complete')
  if (complete && match(complete)) return update(complete)
  const prior = read<Quote>('direct-offer')
  if (prior && match(prior) && Date.parse(prior.expires) > Date.now()) return draw(prior)
  event('checkout')
  await offer(selection)
  async function offer(request: Pick<Quote, 'slug' | 'trip'>, fields?: FormData) {
    if (!match(request)) return fallback()
    root.textContent = t.checking
    try {
      const q = await call<Quote>('offer', { slug: request.slug, trip: request.trip })
      if (q.slug !== request.slug || !sameTrip(q.trip, request.trip) || !match(q)) return fallback()
      if (q.source !== 'live' || q.price.total === null || q.price.tax === null) return fail(b.unpriced)
      if (!storeQuote(q, true)) return fail(t.saveError)
      const changed =
        !fields && selection?.price && JSON.stringify(selection.price) !== JSON.stringify(q.price)
      draw(q, changed ? selection : undefined, fields)
      if (fields) root.querySelector('.sum')?.scrollIntoView({ block: 'center' })
    } catch (e) {
      fail(e instanceof Error && e.message === '409' ? t.unavailable : b.unpriced)
      if (fields) root.append(button(t.retry, () => void offer(request, fields)))
    }
  }
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted && direct && host) location.reload()
})

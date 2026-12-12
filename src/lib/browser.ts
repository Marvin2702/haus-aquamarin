import type { Lang, Trip, Price } from './contract'
import type { Strings } from './strings'
export const lang = document.documentElement.lang as Lang
export const t: Strings = JSON.parse(document.getElementById('translations')!.textContent!)
const storagePrefix = import.meta.env.PUBLIC_PAGES_PREVIEW === 'true' ? 'aq:share:' : 'aq:'
export const get = <T extends HTMLElement = HTMLElement>(s: string, parent: ParentNode = document) =>
  parent.querySelector<T>(s)!
export const read = <T>(key: string): T | null => {
  try {
    return JSON.parse(sessionStorage.getItem(storagePrefix + key) || 'null')
  } catch {
    return null
  }
}
export const save = (key: string, v: unknown) => {
  try {
    sessionStorage.setItem(storagePrefix + key, JSON.stringify(v))
    return true
  } catch {
    return false
  }
}
export const money = (n: number) =>
  new Intl.NumberFormat(lang === 'en' ? 'en-IE' : lang, { style: 'currency', currency: 'EUR' }).format(
    n / 100,
  )
export const date = (iso: string) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(iso + 'T00:00:00Z'),
  )
export const shift = (d: string, n: number) =>
  new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10)
export function sameTrip(a?: Trip | null, b?: Trip | null) {
  return (
    !!a &&
    !!b &&
    Object.keys(a).length === Object.keys(b).length &&
    (Object.keys(a) as (keyof Trip)[]).every((k) => a[k] === b[k])
  )
}
export const count = (r: Trip) => r.adults + r.teens + r.children + r.infants
export function group(r: Trip) {
  const n = count(r)
  return (
    n +
    ' ' +
    (n === 1 ? t.guest : t.guests) +
    (r.dogs ? ' · ' + r.dogs + ' ' + (r.dogs === 1 ? t.dog : t.dogs) : '')
  )
}
export const range = (r: Trip) => date(r.arrival) + ' – ' + date(r.departure)
export const party = (r: Trip) =>
  (['adults', 'teens', 'children', 'infants', 'dogs', 'reduced', 'exempt'] as const)
    .filter((k) => r[k])
    .map((k) => r[k] + ' × ' + (k === 'dogs' && r[k] === 1 ? t.dog : t[k]))
    .join(' · ')
export async function post<T>(action: string, payload: unknown, signal?: AbortSignal): Promise<T> {
  if (import.meta.env.PUBLIC_PAGES_PREVIEW === 'true') throw Error('static')
  const res = await fetch('/api/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: signal || AbortSignal.timeout(18000),
  })
  if (!res.ok && action === 'direct' && res.status === 422) {
    const cause = await res.json()
    throw Error(cause.error === 'incomplete_price' ? 'incomplete_price' : '422')
  }
  if (!res.ok) throw Error(String(res.status))
  return res.json()
}
export function event(action: 'session' | 'search' | 'available' | 'select' | 'checkout') {
  if (import.meta.env.PUBLIC_PAGES_PREVIEW === 'true') return
  const session = read<string>('metrics')
  if (session) void post('events', { session, action }).catch(() => {})
}
export function el(tag: string, txt = '', cls = '') {
  const e = document.createElement(tag)
  e.className = cls
  e.textContent = txt
  return e
}
export function link(txt: string, href: string, cls = 'under') {
  const a = document.createElement('a')
  a.textContent = txt
  a.className = cls
  a.href = href
  return a
}
export function button(txt: string, fn: () => void, cls = 'under') {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = txt
  b.className = cls
  b.onclick = fn
  return b
}
export function sum(p: Price) {
  const d = el('div', '', 'sum')
  d.append(
    el('strong', money(p.total ?? p.stay)),
    el(
      'span',
      p.nights + ' ' + (p.nights === 1 ? t.night : t.nights) + ' · ' + (p.total === null ? t.plus : t.incl),
    ),
  )
  return d
}
export function lines(p: Price, r: Trip, full = false) {
  const box = el('div', '', 'details')
  const row = (s: string, n: number | null, cls = '') => {
    const d = el('div', '', 'price-row ' + cls)
    d.append(el('span', s), el('b', n === null ? t.plus : money(n)))
    box.append(d)
  }
  row(t.base, p.base)
  if (p.short) row(t.short, p.short)
  for (const k of ['dogs', 'linen', 'towels', 'cot', 'chair'] as const)
    if (p[k]) row((k === 'dogs' && r[k] === 1 ? t.dog : t[k]) + ' × ' + r[k], p[k])
  row(t.stay, p.stay, 'subtotal')
  row(t.tax, p.tax)
  if (p.total !== null) row(t.total, p.total, 'total')
  box.append(el('p', t.included + (!r.linen && !r.towels ? ' ' + t.bring : ''), 'fine'))
  if (full) {
    box.append(el('h3', t.payment))
    if (p.deposit) row(t.deposit + ' ' + date(p.depositDate), p.deposit)
    row(p.deposit ? t.balance + ' ' + date(p.balanceDate) : t.due, p.balance)
    box.append(
      el('p', t.town.replace('{days}', String(p.nights + 1)), 'fine'),
      el('h3', t.cancel),
      el('p', t.free + ' ' + date(p.cancelDate) + '. ' + t.policy + ' ' + money(p.cancelBasis) + '.', 'fine'),
    )
    row(t.now + ' (' + p.cancelRate + ' %)', p.cancelCost, 'subtotal')
  }
  return box
}

import { sections } from '../data/info'
import { Problem } from './pricing'
import { units, type Lang, type Quote } from '../lib/contract'
import { strings } from '../lib/strings'
import { bookingCopy } from '../lib/booking-copy'
import type { Transfer } from './smoobu'
export function confirmation(
  q: Quote,
  lang: Lang,
  bank: Transfer,
  status: 'open' | 'partial' | 'paid' | 'unknown',
) {
  const t = strings(lang),
    b = bookingCopy(lang),
    r = q.trip,
    p = q.price
  if (p.tax === null || p.total === null || status === 'unknown')
    throw new Problem(409, 'unverified_confirmation')
  const date = (day: string) =>
    new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { dateStyle: 'long', timeZone: 'UTC' }).format(
      new Date(day + 'T00:00:00Z'),
    )
  const eur = (v: number) =>
    new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(v / 100)
  const subject = b.confirmed + ' · Haus Aquamarin · HA-' + q.id
  const rows = [
    subject,
    units[q.slug].name + ' · Große Tiefe 31, 25761 Büsum',
    date(r.arrival) + ' – ' + date(r.departure),
    (['adults', 'teens', 'children', 'infants'] as const)
      .filter((k) => r[k])
      .map((k) => r[k] + ' × ' + t[k])
      .join(' · '),
    t.base + ' ' + eur(p.base),
    p.short ? t.short + ' ' + eur(p.short) : '',
    ...(['dogs', 'linen', 'towels', 'cot', 'chair'] as const)
      .filter((k) => r[k])
      .map((k) => r[k] + ' × ' + t[k] + ' ' + eur(p[k])),
    t.stay + ' ' + eur(p.stay),
    t.tax + ' ' + eur(p.tax!),
    t.town.replace('{days}', String(p.nights + 1)),
    t.total + ' ' + eur(p.total!),
    b[status],
    b.method,
    p.deposit && status === 'open' ? t.deposit + ' ' + date(p.depositDate) + ' · ' + eur(p.deposit) : '',
    status === 'paid'
      ? ''
      : (p.deposit ? t.balance : t.due) + ' ' + date(p.balanceDate) + ' · ' + eur(p.balance),
    status === 'paid' ? '' : b.payee + ' ' + bank.recipient,
    status === 'paid' ? '' : 'IBAN ' + bank.iban,
    b.reference + ' HA-' + q.id,
    t.free + ' ' + date(p.cancelDate),
    t.policy + ' ' + eur(p.cancelBasis),
    t.now + ' ' + eur(p.cancelCost) + ' (' + p.cancelRate + ' %)',
    t.terms +
      ' · ' +
      p.version +
      ' · https://www.nordsee-buesum-fewo.de/' +
      (lang === 'de' ? '' : lang + '/') +
      'bedingungen/',
    'Iris Borck-Martin · Rehdamm 2 · 25746 Heide · Deutschland · iris_borck@mac.com · +49 172 7952082',
    ...sections.terms.flatMap((s) => [s.title[lang], ...s.paragraphs.map((p) => p[lang])]),
  ]
  return {
    subject,
    body: rows
      .filter(Boolean)
      .map((s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'))
      .join('<br>'),
  }
}

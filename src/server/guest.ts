import type { Lang } from '../lib/contract'
import { langs } from '../lib/contract'
import { Problem, record } from './pricing'
import { validateContact } from './contact'
export type Guest = {
  firstName: string
  lastName: string
  email: string
  phone: string
  street: string
  postalCode: string
  location: string
  country: string
  arrivalTime: string
  language: Lang
}
export function guestOf(value: unknown): Guest {
  const bad = new Problem(422, 'invalid_guest')
  const keys = [
    'firstName',
    'lastName',
    'email',
    'phone',
    'street',
    'postalCode',
    'location',
    'country',
    'arrivalTime',
    'language',
  ]
  if (!record(value) || Object.keys(value).length !== keys.length) throw bad
  const cleaned = Object.fromEntries(
    keys.map((k) => {
      const s = value[k]
      if (
        typeof s !== 'string' ||
        /[\ud800-\udfff]/u.test(s) ||
        !s.trim() ||
        s.length > (k === 'email' ? 254 : 100) ||
        /[<>\x00-\x1f\x7f]/.test(s)
      )
        throw bad
      return [k, s.trim()]
    }),
  ) as Guest
  if (
    !langs.includes(cleaned.language) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(cleaned.arrivalTime) ||
    cleaned.phone.replace(/\D/g, '').length < 5
  )
    throw bad
  validateContact({
    name: cleaned.firstName,
    email: cleaned.email,
    phone: cleaned.phone,
    message: 'HA',
    website: '',
  })
  return cleaned
}
export function isIban(iban: string) {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false
  let check = 0
  for (const c of iban.slice(4) + iban.slice(0, 4)) {
    const digits = String(parseInt(c, 36))
    check = (check * 10 ** digits.length + Number(digits)) % 97
  }
  return check === 1
}

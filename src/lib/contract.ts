import { policy } from './policy'

export const langs = ['de', 'en', 'nl', 'da'] as const
export type Lang = (typeof langs)[number]
export type Local = Record<Lang, string>
export type Slug = 'saphir' | 'rubin' | 'opal' | 'tuerkis' | 'topas' | 'bernstein' | 'smaragd'
export const units: Record<Slug, { id: number; capacity: number; name: string }> = {
  saphir: { id: 133655, capacity: 4, name: 'Saphir' },
  rubin: { id: 133683, capacity: 4, name: 'Rubin' },
  opal: { id: 133658, capacity: 4, name: 'Opal' },
  tuerkis: { id: 133656, capacity: 4, name: 'Türkis' },
  topas: { id: 133657, capacity: 5, name: 'Topas' },
  bernstein: { id: 133660, capacity: 2, name: 'Bernstein' },
  smaragd: { id: 133659, capacity: 2, name: 'Smaragd' },
}
export type Photo = { src: string; small: string; alt: Local; width: number; height: number; plan?: boolean }
export interface Home {
  slug: Slug
  id: number
  name: string
  capacity: number
  area: number
  bedrooms: number
  beds: Local
  floor: Local
  access: Local
  outdoor: Local
  headline: Local
  description: Local
  notes: Local[]
  amenities: Local[]
  photos: Photo[]
}
export type InfoPage = 'about' | 'guide' | 'arrival' | 'longstay' | 'faq' | 'legal' | 'privacy' | 'terms'
export type Page = InfoPage | 'home' | 'apartments' | 'comparison' | 'contact' | 'checkout' | '404' | Slug
export interface Trip {
  arrival: string
  departure: string
  adults: number
  teens: number
  children: number
  infants: number
  dogs: number
  linen: number
  towels: number
  cot: number
  chair: number
  reduced: number
  exempt: number
}
// adults 18+, teens 16-17, children 3-15, infants 0-2. reduced/exempt subsets of adults + teens.
export const limits = {
  adults: 6,
  teens: 5,
  children: 5,
  // Technical input width only. No house limit for infants or dogs.
  infants: 999,
  dogs: 999,
  linen: 5,
  towels: 8,
  cot: 1,
  chair: 1,
  reduced: 5,
  exempt: 5,
} as const satisfies Omit<Trip, 'arrival' | 'departure'>
export const extrasCents = policy.extrasCents
export type Source = 'fixture' | 'live'
export interface Price {
  nights: number
  base: number
  short: number
  dogs: number
  linen: number
  towels: number
  cot: number
  chair: number
  stay: number
  tax: number | null
  total: number | null
  deposit: number
  depositDate: string
  balance: number
  balanceDate: string
  cancelDate: string
  cancelCost: number
  cancelBasis: number
  cancelRate: number
  version: string
}
export type Status =
  'available' | 'occupied' | 'minimum' | 'restriction' | 'capacity' | 'late' | 'error' | 'request'
export type Result = { slug: Slug; status: Status; price?: Price; minimum?: number }
export type Search = { source: Source; results: Result[] }
export type Quote = {
  source: Source
  trip: Trip
  slug: Slug
  price: Price
  token: string
  expires: string
  id: string
}
export type Booking = {
  id: string
  status: 'simulated' | 'pending' | 'changed' | 'expired' | 'unavailable' | 'error'
  payment: 'unpaid'
  quote?: Quote
}

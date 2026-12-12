import { langs, units, type Lang, type Page, type InfoPage } from './contract'
export const paths: Record<Exclude<Page, keyof typeof units>, string> = {
  home: '',
  apartments: 'wohnungen',
  comparison: 'vergleich',
  checkout: 'buchung',
  contact: 'kontakt',
  guide: 'reisefuehrer',
  about: 'ueber-mich',
  arrival: 'anreise',
  longstay: 'langzeit',
  faq: 'faq',
  legal: 'impressum',
  privacy: 'datenschutz',
  terms: 'bedingungen',
  '404': '404',
}
export const infoPages: InfoPage[] = [
  'guide',
  'about',
  'arrival',
  'longstay',
  'faq',
  'legal',
  'privacy',
  'terms',
]
export const pages = import.meta.env?.PUBLIC_PAGES_PREVIEW === 'true'
export const site = pages ? 'https://marvin2702.github.io' : 'https://www.nordsee-buesum-fewo.de'
export const staging = pages || import.meta.env?.PUBLIC_STAGING !== 'false'
export const direct = !staging && import.meta.env?.PUBLIC_DIRECT_BOOKING === 'true'
export function asset(path: string) {
  const prefix = (import.meta.env?.BASE_URL || '/').replace(/\/$/, '')
  return prefix + path
}
function routePath(lang: Lang, page: Page) {
  const tail = page in units ? 'wohnungen/' + page : paths[page as keyof typeof paths]
  return '/' + (lang === 'de' ? '' : lang + '/') + (tail ? tail + '/' : '')
}
export function url(lang: Lang, page: Page = 'home') {
  return asset(routePath(lang, pages && page === '404' ? 'home' : page))
}
export const routes = langs.flatMap((lang) =>
  ([...Object.keys(paths), ...Object.keys(units)] as Page[]).map((page) => ({
    lang,
    page,
    path: routePath(lang, page),
  })),
)

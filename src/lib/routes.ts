import { langs, units, type Lang, type Page, type InfoPage } from './contract'
export const paths: Record<Exclude<Page, keyof typeof units>, string> = {
  home: '',
  apartments: 'wohnungen',
  checkout: 'buchung',
  contact: 'kontakt',
  guide: 'reisefuehrer',
  arrival: 'anreise',
  longstay: 'langzeit',
  faq: 'faq',
  legal: 'impressum',
  privacy: 'datenschutz',
  terms: 'bedingungen',
  '404': '404',
}
export const infoPages: InfoPage[] = ['guide', 'arrival', 'longstay', 'faq', 'legal', 'privacy', 'terms']
export function url(lang: Lang, page: Page = 'home') {
  const tail = page in units ? 'wohnungen/' + page : paths[page as keyof typeof paths]
  return '/' + (lang === 'de' ? '' : lang + '/') + (tail ? tail + '/' : '')
}
export const routes = langs.flatMap((lang) =>
  ([...Object.keys(paths), ...Object.keys(units)] as Page[]).map((page) => ({
    lang,
    page,
    path: url(lang, page),
  })),
)
export const site = 'https://www.nordsee-buesum-fewo.de'
export const staging = import.meta.env.PUBLIC_STAGING !== 'false'

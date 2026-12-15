import type { Lang, Slug } from './contract'
import { rateCopy, typicalRate } from './rates'
import { strings } from './strings'

export function directoryRates(lang: Lang) {
  const now = new Date()
  const labels = rateCopy(lang)
  const t = strings(lang)
  const fmt = new Intl.NumberFormat(lang === 'en' ? 'en-IE' : lang, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  return (slug: Slug) => {
    const cents = typicalRate(slug, now)
    return { cents, text: cents ? labels.typical + ' ' + fmt.format(cents / 100) : t.request }
  }
}

// The two ground-floor family apartments share the same size, layout and view.
export const features = {
  saphir: {
    de: 'Induktionskochfeld',
    en: 'Induction hob',
    nl: 'Inductiekookplaat',
    da: 'Induktionskogeplade',
  },
  rubin: { de: 'Regendusche', en: 'Rain shower', nl: 'Regendouche', da: 'Regnbruser' },
}

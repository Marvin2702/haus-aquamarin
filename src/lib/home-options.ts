import { get, lang, money, read, save, t } from './browser'
import { units, type Result, type Slug, type Trip } from './contract'
import { estimate, shortOfMinimum } from './rates'

// Each option describes a verified feature of the apartment. Bunk beds are not singles.
const options = {
  ground: ['saphir', 'rubin', 'bernstein'],
  balcony: ['opal', 'tuerkis', 'topas', 'smaragd'],
  bedrooms: ['saphir', 'rubin', 'opal', 'tuerkis', 'topas'],
  singles: ['smaragd', 'topas'],
  sea: ['topas'],
} satisfies Record<string, Slug[]>
type Option = keyof typeof options
const missing = {
  ground: ['Nicht im Erdgeschoss', 'Not on the ground floor', 'Niet op de begane grond', 'Ikke i stueetagen'],
  balcony: ['Kein Balkon', 'No balcony', 'Geen balkon', 'Ingen altan'],
  bedrooms: [
    'Weniger als 2 Schlafzimmer',
    'Fewer than 2 bedrooms',
    'Minder dan 2 slaapkamers',
    'Færre end 2 soveværelser',
  ],
  singles: [
    'Keine separaten Einzelbetten',
    'No separate single beds',
    'Geen losse eenpersoonsbedden',
    'Ingen separate enkeltsenge',
  ],
  sea: ['Kein Meerblick', 'No sea view', 'Geen zeezicht', 'Ingen havudsigt'],
} satisfies Record<Option, string[]>
const label = { de: 0, en: 1, nl: 2, da: 3 }[lang]
type Results = 'base' | 'pending' | 'estimate' | 'error' | Result[]

export function installHomeOptions(onChange: () => void) {
  const panel = get('[data-home-filters]')
  if (!panel) return
  const list = get('.apartment-tiles, .compare-table')
  const rows = Array.from(list.children, (child) => {
    const node = child as HTMLElement
    const slug = (node.dataset.compareUnit ?? node.dataset.slug) as Slug
    const price = node.querySelector<HTMLElement>('.compare-price')
    return {
      node,
      slug,
      main: price?.querySelector('strong'),
      detail: price?.querySelector('small'),
      base: price?.querySelector('strong')?.textContent ?? '',
      note: price?.querySelector('small')?.textContent ?? '',
      cents: Number(node.dataset.base) || Infinity,
      rank: 0,
    }
  })
  const compare = get<HTMLSelectElement>('#sort-comparison')
  if (compare) {
    get('[data-sort-control]').hidden = false
    compare.onchange = () => {
      save('comparison-sort', compare.value)
      arrange()
    }
  }
  const buttons = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-filter-home]'))
  const clear = get<HTMLButtonElement>('[data-clear-homes]', panel)
  const count = get('[data-home-count]', panel)
  const selected = new Set<Option>()
  let party = 2
  let results: Results = 'base'
  const minimums = new Map<Slug, number>()

  function unmet(slug: Slug) {
    return [...selected].filter((k) => !(options[k] as Slug[]).includes(slug))
  }

  function restore() {
    if (compare) {
      const sort = read<string>('comparison-sort')
      compare.value = sort && Array.from(compare.options).some((o) => o.value === sort) ? sort : 'default'
    }
    const stored = read<string[]>('home-options')
    selected.clear()
    if (Array.isArray(stored))
      for (const key of Object.keys(options) as Option[]) {
        if (stored.includes(key)) selected.add(key)
      }
    arrange()
  }
  function change(option?: Option) {
    if (!option) selected.clear()
    else if (!selected.delete(option)) {
      if (option === 'ground') selected.delete('balcony')
      if (option === 'balcony') selected.delete('ground')
      selected.add(option)
    }
    save('home-options', [...selected])
    arrange()
    onChange()
  }
  buttons.forEach((b) => (b.onclick = () => change(b.dataset.filterHome as Option)))
  clear.onclick = () => {
    change()
    buttons[0].focus({ preventScroll: true })
  }
  function arrange() {
    clear.hidden = selected.size === 0
    for (const b of buttons)
      b.setAttribute('aria-pressed', String(selected.has(b.dataset.filterHome as Option)))
    let fits = 0,
      open = 0,
      available = 0,
      candidates = 0
    for (const row of rows) {
      const { node, slug } = row
      const personal = unmet(slug).map((k) => missing[k][label])
      const capacity = party > units[slug].capacity
      node.toggleAttribute('data-capacity', capacity)
      const record = Array.isArray(results) ? results.find((x) => x.slug === slug) : null
      const blocked = record && ['occupied', 'minimum', 'restriction', 'capacity'].includes(record.status)
      const minimum = minimums.get(slug)
      if (!personal.length && !capacity) candidates++
      const reason = [...personal]
      if (capacity) reason.unshift(t.capacity)
      else if (blocked) reason.unshift(t[record.status])
      else if (minimum) reason.unshift(t.minimum + ' · ' + minimum + ' ' + t.nights)
      const hint = get('.mismatch-reason', node)
      // The detail of a returned restriction is already shown in the price field.
      const showCapacity = capacity && !record && results !== 'estimate'
      hint.textContent = (showCapacity ? [t.capacity, ...personal] : personal).join(' · ')
      hint.hidden = !hint.textContent
      if (reason.length) {
        node.dataset.mismatch = reason.join(' · ')
        row.rank = 2
      } else {
        fits++
        if (record?.status === 'available' && record.price) available++
        else if (record || results === 'error') open++
        delete node.dataset.mismatch
        row.rank = record && record.status !== 'available' ? 1 : 0
      }
    }
    const n = rows.length
    const feedback =
      fits === 0
        ? [
            'Keine passende Wohnung',
            'No matching apartment',
            'Geen passend appartement',
            'Ingen matchende lejligheder',
          ][label]
        : [
            fits + ' von ' + n + (fits === 1 ? ' passt' : ' passen'),
            fits + ' of ' + n + (fits === 1 ? ' matches' : ' match'),
            fits + ' van ' + n + (fits === 1 ? ' past' : ' passen'),
            fits + ' af ' + n + ' passer',
          ][label]
    // A group-size match or an unverified request is not an available apartment.
    const pending = [
      'Verfügbarkeit offen',
      'Availability unconfirmed',
      'Beschikbaarheid onbekend',
      'Ledighed ikke bekræftet',
    ][label]
    count.textContent = fits === n && !selected.size ? '' : feedback
    if (open) count.textContent = (count.textContent ? count.textContent + ' · ' : '') + pending
    const heading = document.querySelector<HTMLElement>('#report strong[data-overall]')
    if (heading) {
      heading.textContent = !selected.size
        ? heading.dataset.overall!
        : Array.isArray(results) && candidates && !open
          ? available + ' / ' + candidates + ' · ' + t.available
          : feedback + (open ? ' · ' + pending : '')
    }
    const score = (r: (typeof rows)[number]) => {
      switch (compare?.value) {
        case 'price':
          return r.cents
        case 'area':
          return -Number(r.node.dataset.area)
        case 'guests':
          return -units[r.slug].capacity
        default:
          return 0
      }
    }
    const ordered = [...rows].sort((a, b) => a.rank - b.rank || score(a) - score(b))
    // Use real DOM order so the visual and keyboard sequences remain identical.
    ordered.forEach(({ node }, i) => {
      if (list.children[i] !== node) list.insertBefore(node, list.children[i])
    })
  }
  panel.hidden = false
  restore()
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) restore()
  })

  function update(trip: Trip, state: Results = 'base') {
    party = trip.adults + trip.teens + trip.children
    results = state
    minimums.clear()
    if (state === 'estimate')
      for (const { slug } of rows) {
        const minimum = shortOfMinimum(slug, trip)
        if (minimum) minimums.set(slug, minimum)
      }
    if (compare) {
      get('[data-base-note]').hidden = state !== 'base'
      get('[data-estimate-note]').hidden = state !== 'estimate'
      for (const row of rows) {
        const { slug, node, main, detail } = row
        if (!main || !detail) continue
        row.cents = Infinity
        if (state === 'base') {
          delete node.dataset.status
          main.textContent = row.base
          detail.textContent = row.note
          row.cents = Number(node.dataset.base) || Infinity
          continue
        }
        const record = Array.isArray(state) ? state.find((x) => x.slug === slug) : null
        const capacity = party > units[slug].capacity
        const price = capacity
          ? null
          : state === 'estimate'
            ? estimate(slug, trip)
            : record?.status === 'available'
              ? record.price
              : null
        if (price) {
          node.dataset.status = state === 'estimate' ? 'estimate' : 'available'
          row.cents = price.total ?? price.stay
          main.textContent = money(row.cents)
          detail.textContent = price.total == null ? t.plus : t.incl
        } else {
          const minimum = record?.minimum ?? minimums.get(slug)
          const status = capacity
            ? 'capacity'
            : (record?.status ?? (minimum ? 'minimum' : state === 'pending' ? 'checking' : 'request'))
          node.dataset.status = status
          main.textContent = status === 'error' || status === 'available' ? t.request : t[status]
          detail.textContent = !capacity && minimum ? minimum + ' ' + t.nights : ''
        }
      }
    }
    arrange()
  }
  return { update, matches: (slug: Slug) => !unmet(slug).length && party <= units[slug].capacity }
}

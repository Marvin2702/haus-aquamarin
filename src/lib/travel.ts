import { travelIcon, travelMap, type Destination } from './travelMap'
import type { Trip } from './contract'

type View = 'map' | 'list' | 'trip'
export function startTravel(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const all = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(s))
  const cards = all('#travel-list [data-place]')
  const destinations: Destination[] = cards.map((card) => ({
    id: card.dataset.place!,
    name: card.querySelector('h3')!.textContent!,
    lat: Number(card.dataset.lat),
    lon: Number(card.dataset.lon),
    theme: card.dataset.theme!,
    distance: card.querySelector('[data-distance]')!.textContent!,
    regional: card.dataset.tags!.split(' ').includes('region'),
  }))
  for (const card of cards)
    card.querySelector('.travel-icon')!.append(travelIcon(card.dataset.place!, card.dataset.theme!))
  const store = root.dataset.store
  const known = (key: string) => destinations.some((p) => p.id === key)
  const tabs = all('[data-tab]')
  const filters = all('[data-filter]')
  let active = 'lagune',
    category = 'all',
    view: View = 'map'
  const saved = new Set<string>()
  const read = (key: string) => {
    try {
      return JSON.parse(sessionStorage.getItem(store + key) ?? 'null')
    } catch {
      return null
    }
  }
  const summary = get('[data-summary]')
  let beds = 0
  function refreshTrip() {
    const trip = read('trip') as Trip | null
    const fmt = new Intl.DateTimeFormat(
      document.documentElement.lang === 'en' ? 'en-GB' : document.documentElement.lang,
      { dateStyle: 'medium', timeZone: 'UTC' },
    )
    const date = (iso: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
      const value = new Date(iso + 'T00:00:00Z')
      return Number.isFinite(value.getTime()) && value.toISOString().startsWith(iso) ? fmt.format(value) : ''
    }
    type Field = Exclude<keyof Trip, 'arrival' | 'departure'>
    const fields = JSON.parse(summary.dataset.fields!) as Record<Field, string>
    const arrival = trip && date(trip.arrival)
    const departure = trip && date(trip.departure)
    get('[data-dates]').textContent =
      arrival && departure
        ? arrival + ' – ' + departure
        : arrival
          ? summary.dataset.in + ' · ' + arrival
          : departure
            ? summary.dataset.out + ' · ' + departure
            : ''
    beds = trip ? trip.adults + trip.teens + trip.children : 0
    get('[data-party]').textContent = trip
      ? (Object.keys(fields) as Field[])
          .filter((key) => Number.isSafeInteger(trip[key]) && trip[key] > 0)
          .map(
            (key) =>
              trip[key] + ' × ' + (key === 'dogs' && trip[key] === 1 ? summary.dataset.dog : fields[key]),
          )
          .join(' · ')
      : ''
  }
  function updateButtons() {
    for (const button of all('[data-save]')) {
      const id = button.dataset.save!
      const marked = saved.has(id)
      const label = marked
        ? button.closest('[data-saved]')
          ? button.dataset.remove
          : button.dataset.savedLabel
        : button.dataset.add
      button.setAttribute('aria-pressed', String(marked))
      button.querySelector('span')!.textContent = label!
      button.setAttribute('aria-label', label + ' · ' + destinations.find((d) => d.id === id)!.name)
    }
    get('[data-count]').hidden = !saved.size
    get('[data-count]').textContent = String(saved.size)
  }
  const cardFor = (id: string) => {
    const card = cards.find((c) => c.dataset.place === id)!.cloneNode(true) as HTMLElement
    card.hidden = false
    return card
  }
  function savedList() {
    const target = get('[data-saved]')
    target.replaceChildren(...Array.from(saved, cardFor))
    get('[data-empty]').hidden = !!saved.size
    get('p[data-saved-label]').hidden = !saved.size || !get('[data-blocked]').hidden
    updateButtons()
  }
  function recover() {
    if (get('[data-blocked]').hidden) saved.clear()
    const previous: unknown = read('travel')
    if (Array.isArray(previous)) {
      for (const id of previous) if (typeof id === 'string' && known(id)) saved.add(id)
    }
    refreshTrip()
    savedList()
  }
  function toggleSaved(id: string) {
    const next = Array.from(saved).indexOf(id)
    if (saved.has(id)) saved.delete(id)
    else saved.add(id)
    try {
      if (saved.size) sessionStorage.setItem(store + 'travel', JSON.stringify([...saved]))
      else sessionStorage.removeItem(store + 'travel')
      get('[data-blocked]').hidden = true
    } catch {
      get('[data-blocked]').hidden = false
    }
    savedList()
    if (view === 'trip') {
      const buttons = all('[data-saved] [data-save]')
      ;(buttons[next] ?? buttons.at(-1) ?? get('[data-browse]')).focus()
    }
  }
  const map = travelMap(root, destinations, select)
  const step = (dir: number) => {
    const shown = cards.filter((c) => !c.hidden)
    const current = shown.findIndex((c) => c.dataset.place === active)
    const i =
      current === -1 ? (dir < 0 ? shown.length - 1 : 0) : (current + dir + shown.length) % shown.length
    select(shown[i].dataset.place!, dir)
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const behavior = () => (motion.matches ? ('instant' as const) : ('smooth' as const))
  const filterStrip = get('[data-filter-strip]')
  const handles = all('[data-nudge]')
  function refreshFilters() {
    const remaining = filterStrip.scrollWidth - filterStrip.clientWidth
    handles[0].hidden = filterStrip.scrollLeft < 2
    handles[1].hidden = remaining - filterStrip.scrollLeft < 2
  }
  function positionTab() {
    const tab = get('#view-' + view)
    const indicator = get('[data-indicator]')
    indicator.style.width = tab.offsetWidth + 'px'
    indicator.style.height = tab.offsetHeight + 'px'
    indicator.style.transform = 'translate(' + tab.offsetLeft + 'px,' + tab.offsetTop + 'px)'
  }
  const observer = new ResizeObserver(() => {
    refreshFilters()
    positionTab()
  })
  observer.observe(get('.travel-tabs'))
  observer.observe(filterStrip)
  for (const tab of tabs) observer.observe(tab)
  filterStrip.addEventListener('scroll', refreshFilters, { passive: true })
  const detail = get('[data-active]')
  let swipe: { x: number; y: number } | null = null
  detail.addEventListener(
    'touchstart',
    (e) => {
      const touch = e.touches[0]
      swipe =
        e.touches.length === 1 && !(e.target as Element).closest('button,a')
          ? { x: touch.clientX, y: touch.clientY }
          : null
    },
    { passive: true },
  )
  detail.addEventListener('touchcancel', () => {
    swipe = null
  })
  detail.addEventListener(
    'touchend',
    (e) => {
      if (!swipe) return
      const finger = e.changedTouches[0]
      const dx = finger.clientX - swipe.x,
        dy = finger.clientY - swipe.y
      swipe = null
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1)
    },
    { passive: true },
  )

  function display() {
    const shown = cards.filter((c) => !c.hidden)
    const currentIndex = shown.findIndex((c) => c.dataset.place === active)
    get('[data-position]').textContent =
      currentIndex < 0
        ? 'Haus Aquamarin'
        : get('[data-map]').dataset.countText + ' · ' + (currentIndex + 1) + ' / ' + shown.length
    for (const arrow of all('[data-step]')) arrow.hidden = shown.length < 2
    const output = get('[data-active]')
    output.replaceChildren()
    if (active === 'haus') {
      output.append(get<HTMLTemplateElement>('[data-home]').content.cloneNode(true))
    } else {
      const card = cardFor(active)
      card.querySelector('[data-show]')!.remove()
      const tags = card.dataset.tags!.split(' ')
      const topic =
        ['hund', 'regen', 'familie', 'strand'].find((s) => tags.includes(s) && category === s) ??
        ['hund', 'strand', 'regen', 'familie'].find((s) => tags.includes(s)) ??
        'strand'
      const matches = (key: string) => get<HTMLTemplateElement>('[data-stay="' + key + '"]')
      const room = [matches(topic), matches('familie')].find((t) => t && Number(t.dataset.capacity) >= beds)
      output.append(card)
      if (room) output.append(room.content.cloneNode(true))
    }
    updateButtons()
  }
  // Keep a bookmarkable, language-neutral map position. No travel or booking details enter the URL.
  function remember() {
    const hash = view === 'trip' ? 'reise' : view === 'list' ? 'liste' : 'karte-' + active
    history.replaceState(history.state, '', '#' + hash)
    for (const a of document.querySelectorAll<HTMLAnchorElement>('.lang a[lang]')) a.hash = hash
  }
  function switchView(tab: View) {
    map.dismiss()
    view = tab
    get(view === 'map' ? '[data-map-credits]' : '[data-credits]').append(get('.travel-source'))
    for (const item of tabs) {
      const on = tab === item.dataset.tab
      item.setAttribute('aria-selected', String(on))
      item.tabIndex = on ? 0 : -1
      get('#' + item.getAttribute('aria-controls')).hidden = !on
    }
    get('[data-filters]').hidden = view === 'trip'
    positionTab()
    refreshFilters()
    if (view === 'trip') refreshTrip()
    if (view === 'map') map.draw()
  }
  function filter(tag: string, focus = false, animate = false) {
    category = tag
    for (const item of filters) item.setAttribute('aria-pressed', String(tag === item.dataset.filter))
    const ids = new Set<string>()
    for (const card of cards) {
      card.hidden = tag !== 'all' && !card.dataset.tags!.split(' ').includes(tag)
      if (!card.hidden) ids.add(card.dataset.place!)
    }
    get('[data-list-count]').textContent = String(ids.size)
    if (!focus || (!ids.has(active) && active !== 'haus')) active = [...ids][0]!
    map.view(ids, active, focus, animate)
    display()
  }
  function select(id: string, dir = 0) {
    const from = view
    active = id
    if (from !== 'map') switchView('map')
    filter(from === 'trip' ? 'all' : category, true, true)
    remember()
    const frame = get('[data-map]')
    const bounds = frame.getBoundingClientRect()
    if (!dir) get('[data-active]').focus({ preventScroll: true })
    if (from !== 'map' || bounds.top < -40 || bounds.bottom > innerHeight - 65)
      frame.scrollIntoView({ block: 'start', behavior: behavior() })
    if (!motion.matches)
      detail.animate(
        [
          { opacity: 0.55, transform: dir ? 'translateX(' + dir * 16 + 'px)' : 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 225, easing: 'ease-out' },
      )
  }
  function openTab(tab: View, focus = false) {
    switchView(tab)
    remember()
    if (focus) get('#view-' + tab).focus()
  }
  get('[role=tablist]').onkeydown = (e) => {
    const i = tabs.indexOf(e.target as HTMLElement)
    if (i < 0) return
    const n = tabs.length
    const next = (
      { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 } as Record<string, number>
    )[e.key]
    if (next === undefined) return
    e.preventDefault()
    openTab(tabs[next].dataset.tab as View, true)
  }
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) {
      const target = e.target as Element
      if (target.closest('a') || window.getSelection()?.toString() || view === 'map') return
      const card = target.closest<HTMLElement>('[data-place]')
      if (card?.dataset.place) select(card.dataset.place)
      return
    }
    const data = b.dataset
    if (data.step) step(Number(data.step))
    if (data.nudge)
      filterStrip.scrollBy({
        left: Number(data.nudge) * filterStrip.clientWidth * 0.68,
        behavior: behavior(),
      })
    if (data.tab) openTab(data.tab as View)
    if (data.filter) {
      filter(data.filter, false, true)
      const x = b.getBoundingClientRect().left - filterStrip.getBoundingClientRect().left
      if (x < 42 || x + b.offsetWidth > filterStrip.clientWidth - 42)
        filterStrip.scrollBy({
          left: x + (b.offsetWidth - filterStrip.clientWidth) / 2,
          behavior: behavior(),
        })
      remember()
    }
    if (data.save) toggleSaved(data.save)
    if (data.show) select(data.show)
    if (b.hasAttribute('data-browse')) openTab('list', true)
  })
  for (const button of all('[data-controls],[data-show],[data-save],[data-download]')) button.hidden = false
  root.classList.add('ready')
  recover()
  const hash = location.hash.slice(1)
  const id = hash.startsWith('karte-') ? hash.slice(6) : ''
  const focus = id === 'haus' || known(id)
  if (focus) active = id
  switchView(hash === 'liste' ? 'list' : hash === 'reise' ? 'trip' : 'map')
  filter('all', focus)
  if (focus || view !== 'map') remember()
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      recover()
      display()
      map.draw()
    }
  })
}

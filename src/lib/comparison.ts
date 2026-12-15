import type { Slug } from './contract'
import { get, read, save, t } from './browser'

// Keep the search, gallery, quote and booking controls on the original card.
// The comparison only changes which cards and attributes are visible.
export function installComparison(list: HTMLElement, onChange: () => void) {
  const section = get('#wohnungen')
  const controls = get('.comparison-bar', section)
  const heading = get('[data-directory-heading]', section)
  const choice = get('.view-choice', section)
  const modes = Array.from(choice.querySelectorAll<HTMLButtonElement>('[data-layout]'))
  const pick = get('[data-choose-homes]', controls)
  const differences = get<HTMLInputElement>('[data-differences]', controls)
  const prev = get<HTMLButtonElement>('[data-compare-prev]', controls)
  const next = get<HTMLButtonElement>('[data-compare-next]', controls)
  const position = get('[data-compare-position]', controls)
  const steps = get('.step-pair', controls)
  const note = get('[data-difference-note]', controls)
  const strip = get('[data-compare-strip]', section)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const compareByDefault = section.dataset.defaultView === 'compare'
  const active = () => section.dataset.view === 'compare'
  const focusCards = () => Array.from(list.querySelectorAll<HTMLElement>('.apartment-tile:not([hidden])'))
  const includes = (slug: Slug) =>
    !active() || !pick.dataset.selection || pick.dataset.selection.split(',').includes(slug)
  const fromUrl = () => location.hash === '#vergleich' || (compareByDefault && location.hash !== '#wohnungen')
  let cards: HTMLElement[] = []
  let step = 0
  let columns = 0
  let resetPosition = false
  let frame = 0
  let previousMotion: Animation | undefined

  function alignFacts() {
    const groups = new Map<string, HTMLElement[]>()
    for (const card of cards) {
      for (const cell of card.querySelectorAll<HTMLElement>('[data-compare-fact]')) {
        const key = cell.dataset.compareFact!
        if (!groups.has(key)) groups.set(key, [])
        groups.get(key)!.push(cell)
      }
    }
    let hiddenRows = 0
    for (const cells of groups.values()) {
      const same =
        differences.checked && new Set(cells.map((cell) => get('dd', cell).textContent?.trim())).size === 1
      if (same) hiddenRows++
      for (const cell of cells) cell.hidden = same
    }
    note.hidden = !differences.checked || hiddenRows > 0
    list.style.setProperty('--facts', String(groups.size - hiddenRows))
  }

  function progress() {
    if (!active() || !step) return
    const index = Math.max(0, Math.min(cards.length - columns, Math.round(list.scrollLeft / step)))
    prev.disabled = index === 0
    next.disabled = index + columns >= cards.length
    const first = index + 1
    const last = Math.min(cards.length, index + columns)
    const label = (first === last ? first : first + '–' + last) + ' / ' + cards.length
    if (position.textContent !== label) position.textContent = label
    strip.scrollLeft = list.scrollLeft
  }

  function measure() {
    if (!active() || cards.length < 2) return
    const width = cards[0].getBoundingClientRect().width
    if (!width) return
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0
    step = width + gap
    columns = Math.min(cards.length, Math.max(1, Math.round((list.clientWidth + gap) / step)))
    steps.hidden = columns >= cards.length
    if (resetPosition) list.scrollTo({ left: 0, behavior: 'instant' })
    resetPosition = false
    progress()
    sticky()
  }

  // The compact heading stays aligned with the scrollable columns as long as
  // the details are on screen. No copy of an interactive control is needed.
  function sticky() {
    if (!active() || !cards.length) return
    const firstTitle = get('.tile-title', cards[0]).getBoundingClientRect()
    const pinned = document.querySelector<HTMLElement>('.booking-strip[data-pinned]')?.offsetHeight ?? 0
    const show = firstTitle.bottom <= pinned && list.getBoundingClientRect().bottom > pinned + 64
    strip.classList.toggle('show', show)
  }
  function refresh(reset = false) {
    if (!active()) return
    resetPosition ||= reset
    cards = focusCards()
    section.toggleAttribute('data-pair', cards.length === 2)
    alignFacts()
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!active()) return
      strip.replaceChildren(
        ...cards.map((card) => {
          const name = document.createElement('span')
          name.textContent = get('h3', card).textContent?.trim() || ''
          if (card.hasAttribute('data-mismatch')) name.className = 'muted'
          return name
        }),
      )
      measure()
    })
  }
  function move(direction: number) {
    if (!step || !active()) return
    const at = Math.round(list.scrollLeft / step)
    list.scrollTo({ left: (at + direction) * step, behavior: reduce.matches ? 'instant' : 'smooth' })
  }
  prev.onclick = () => move(-1)
  next.onclick = () => move(1)
  list.addEventListener('keydown', (e) => {
    if (!active() || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.target !== list) return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    move(e.key === 'ArrowRight' ? 1 : -1)
  })
  list.addEventListener('scroll', progress, { passive: true })
  window.addEventListener('scroll', sticky, { passive: true })
  new ResizeObserver(measure).observe(list)

  function setView(compare: boolean) {
    section.dataset.view = compare ? 'compare' : 'grid'
    for (const b of modes) b.setAttribute('aria-pressed', String(b.dataset.layout === section.dataset.view))
    controls.hidden = !compare
    list.setAttribute('aria-label', compare ? t.comparison : t.apartments)
    if (compare) list.tabIndex = 0
    else {
      list.removeAttribute('tabindex')
      strip.replaceChildren()
      strip.classList.remove('show')
      section.removeAttribute('data-pair')
      list.scrollLeft = 0
    }
    get('h1, h2', heading).textContent = compare ? t.comparison : heading.dataset.all!
    for (const a of document.querySelectorAll<HTMLAnchorElement>('.lang a[lang]'))
      a.hash = compare === compareByDefault ? '' : compare ? 'vergleich' : 'wohnungen'
    resetPosition = true
  }
  function applyView(compare: boolean, user: boolean) {
    if (active() === compare) return
    if (user) history.pushState(history.state, '', compare ? '#vergleich' : '#wohnungen')
    setView(compare)
    onChange()
    if (user) {
      previousMotion?.cancel()
      if (!reduce.matches)
        previousMotion = list.animate(
          [
            { opacity: 0.45, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 270, easing: 'cubic-bezier(.2,.7,.2,1)' },
        )
      const top = choice.getBoundingClientRect().top
      if (top > innerHeight * 0.3 || top < 0)
        section.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'instant' : 'smooth' })
    }
  }
  choice.hidden = false
  modes.forEach((b) => (b.onclick = () => applyView(b.dataset.layout === 'compare', true)))
  differences.checked = read('comparison-differences') === true
  differences.onchange = () => {
    save('comparison-differences', differences.checked)
    alignFacts()
  }
  pick.addEventListener('homes-picked', () => {
    if (!active()) return
    resetPosition = true
    onChange()
  })
  window.addEventListener('hashchange', () => applyView(fromUrl(), false))
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) applyView(fromUrl(), false)
  })
  setView(fromUrl())
  return { active, includes, refresh }
}

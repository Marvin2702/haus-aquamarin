import { date, el, get, lang, shift, t } from './browser'
import { popupRates } from './nightly'
import type { Slug } from './contract'

type Side = 'arrival' | 'departure'
const copy = {
  de: ['Anreise wählen', 'Abreise wählen', 'Vorheriger Monat', 'Nächster Monat'],
  en: ['Choose check-in', 'Choose check-out', 'Previous month', 'Next month'],
  nl: ['Kies je aankomst', 'Kies je vertrek', 'Vorige maand', 'Volgende maand'],
  da: ['Vælg ankomst', 'Vælg afrejse', 'Forrige måned', 'Næste måned'],
}[lang]
const locale = lang === 'en' ? 'en-GB' : lang
const dates = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
const readable = dates({ dateStyle: 'full' })
const monthName = dates({ month: 'long', year: 'numeric' })
const weekday = dates({ weekday: 'short' })
const start = (iso: string) => iso.slice(0, 7) + '-01'
const time = (iso: string) => Date.parse(iso + 'T00:00:00Z')
const nights = (a: string, b: string) => (time(b) - time(a)) / 86400000
function nextMonth(iso: string, offset: number) {
  const d = new Date(time(start(iso)))
  d.setUTCMonth(d.getUTCMonth() + offset)
  return d.toISOString().slice(0, 10)
}
const pickMonth = (iso: string, offset: number) => {
  const month = nextMonth(iso, offset)
  const last = Number(shift(nextMonth(month, 1), -1).slice(-2))
  return shift(month, Math.min(last, Number(iso.slice(-2))) - 1)
}

export function installDatePicker(
  form: HTMLFormElement,
  from: HTMLInputElement,
  to: HTMLInputElement,
  today: string,
  commit: (a: string, b: string) => void,
) {
  const panel = get<HTMLDialogElement>('#date-picker', form)
  const months = get('[data-months]', panel)
  const rates = form.dataset.unit ? popupRates(panel, form.dataset.unit as Slug) : null
  const title = get('#range-title', panel)
  const info = get('[data-range-info]', panel)
  const back = get<HTMLButtonElement>('[data-month-prev]', panel)
  const next = get<HTMLButtonElement>('[data-month-next]', panel)
  const clear = get<HTMLButtonElement>('[data-clear-dates]', panel)
  back.setAttribute('aria-label', copy[2])
  next.setAttribute('aria-label', copy[3])
  const compact = matchMedia('(max-width: 799px)')
  const sides: Side[] = ['arrival', 'departure']
  const trigger = (side: Side) => get<HTMLButtonElement>('[data-open-date=' + side + ']', form)
  const tab = (side: Side) => get<HTMLButtonElement>('[data-edit-date=' + side + ']', panel)
  let side: Side = 'arrival',
    opened: Side = 'arrival'
  let first = '',
    last = '',
    view = today,
    cursor = today
  let cells: HTMLButtonElement[] = []
  const end = () => nextMonth(view, compact.matches ? 1 : 2)
  const selected = (field: Side) => (field === 'arrival' ? first : last)
  function caption(value: string) {
    return value && value >= today ? date(value) : t.pick
  }
  function updateHead() {
    title.textContent = copy[side === 'arrival' ? 0 : 1]
    for (const key of sides) {
      const editing = key === side
      const value = caption(selected(key))
      const control = tab(key)
      control.setAttribute('aria-pressed', String(editing))
      get('span', control).textContent = value
      trigger(key).classList.toggle('editing', editing)
      get('[data-date=' + key + ']', form).textContent = value
    }
    clear.disabled = !(first || last || from.value || to.value)
  }
  function highlight(hover = '') {
    const a = side === 'arrival' && hover && last && hover < last ? hover : first
    const b = side === 'departure' && hover && first && hover > first ? hover : last
    for (const cell of cells) {
      const iso = cell.dataset.day!
      cell.classList.toggle('between', !!a && !!b && iso > a && iso < b)
      cell.classList.toggle('range-start', iso === a && !!b)
      cell.classList.toggle('range-end', iso === b && !!a)
      cell.classList.toggle(
        'preview-day',
        iso === hover && (iso === a || iso === b) && iso !== first && iso !== last,
      )
    }
    const stay = a && b && b > a ? nights(a, b) : 0
    const label = stay ? stay + ' ' + (stay === 1 ? t.night : t.nights) : ''
    rates?.feedback(hover)
    if (info.textContent !== label) info.textContent = label
  }
  function ensureCursor() {
    if (cursor < today) cursor = today
    if (cursor < view || cursor >= end()) view = start(cursor)
  }
  function focusDay() {
    const active = cells.find((c) => c.dataset.day === cursor)
    if (!active) return
    for (const c of cells) c.tabIndex = c === active ? 0 : -1
    active.focus({ preventScroll: true })
    const rect = active.getBoundingClientRect(),
      parent = panel.getBoundingClientRect()
    if (rect.top < parent.top || rect.bottom > parent.bottom) active.scrollIntoView({ block: 'nearest' })
  }
  function draw(focus = true) {
    updateHead()
    ensureCursor()
    back.disabled = view <= start(today)
    next.disabled = end() >= '9999-11-01'
    cells = []
    const content = document.createDocumentFragment()
    for (let i = 0; i < (compact.matches ? 1 : 2); i++) {
      const anchor = nextMonth(view, i)
      const block = el('section', '', 'date-month')
      const heading = el('h3', monthName.format(time(anchor)))
      heading.id = 'shown-month-' + i
      block.setAttribute('aria-labelledby', heading.id)
      block.append(heading)
      const grid = el('div', '', 'month-days')
      for (let d = 0; d < 7; d++) {
        const name = el(
          'span',
          weekday
            .format(time(shift('2026-01-05', d)))
            .replace(/\.$/, '')
            .slice(0, 2),
          'weekday',
        )
        name.setAttribute('aria-hidden', 'true')
        grid.append(name)
      }
      const offset = (new Date(time(anchor)).getUTCDay() + 6) % 7
      for (let n = 0; n < offset; n++) grid.append(el('span'))
      const stop = nextMonth(anchor, 1)
      for (let iso = anchor; iso < stop; iso = shift(iso, 1)) {
        const cell = document.createElement('button')
        cell.type = 'button'
        cell.dataset.day = iso
        cell.tabIndex = cursor === iso ? 0 : -1
        cell.disabled = iso < today || (side === 'departure' && !first && iso === today)
        const label = iso === first ? t.arrivalDate : iso === last ? t.departure : ''
        cell.setAttribute('aria-label', readable.format(time(iso)) + (label ? ' · ' + label : ''))
        cell.setAttribute('aria-pressed', String(!!label))
        if (iso === today) cell.setAttribute('aria-current', 'date')
        cell.append(el('span', String(Number(iso.slice(-2)))))
        cell.onclick = () => choose(iso)
        cell.onpointerenter = (e) => {
          if (e.pointerType === 'mouse' && !cell.disabled) highlight(iso)
        }
        cell.onkeydown = (e) => move(e, iso)
        cells.push(cell)
        grid.append(cell)
      }
      grid.onpointerleave = () => highlight()
      block.append(grid)
      content.append(block)
    }
    months.replaceChildren(content)
    rates?.show(cells, first, side)
    highlight()
    if (focus) focusDay()
  }
  function choose(iso: string) {
    if (rates && !rates.allows(iso, opened === 'departure' ? last : '')) return
    if (side === 'arrival') {
      first = iso
      if (opened === 'departure' && last > iso && nights(iso, last) <= 366) return finish()
      last = ''
      side = 'departure'
      cursor = shift(iso, 1)
    } else {
      if (first && iso > first && nights(first, iso) <= 366) {
        last = iso
        return finish()
      }
      if (first && iso <= first) {
        first = iso
        last = ''
        cursor = shift(iso, 1)
      } else {
        last = iso
        first = ''
        side = 'arrival'
        opened = 'departure'
        cursor = shift(iso, -1)
      }
    }
    draw()
  }
  function finish() {
    panel.close()
    restore()
    commit(first, last)
  }
  function restore() {
    for (const key of sides) {
      trigger(key).classList.remove('editing')
      trigger(key).setAttribute('aria-expanded', 'false')
      const iso = key === 'arrival' ? from.value : to.value
      get('[data-date=' + key + ']', form).textContent = iso ? date(iso) : t.pick
    }
  }
  function move(e: KeyboardEvent, iso: string) {
    const dow = (new Date(time(iso)).getUTCDay() + 6) % 7
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -dow,
      End: 6 - dow,
    }
    if (Object.hasOwn(offsets, e.key)) cursor = shift(iso, offsets[e.key])
    else if (e.key === 'PageUp' || e.key === 'PageDown')
      cursor = pickMonth(iso, (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1))
    else return
    e.preventDefault()
    const minimum = side === 'departure' && !first ? shift(today, 1) : today
    if (cursor < minimum) cursor = minimum
    if (cursor < view || cursor >= end()) draw()
    else focusDay()
    highlight(cursor)
  }
  function pageMonth(offset: number) {
    const dest = nextMonth(view, offset)
    if (dest < start(today)) return
    view = dest
    cursor = pickMonth(cursor, offset)
    if (side === 'departure' && !first && cursor <= today) cursor = shift(today, 1)
    draw(false)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      months.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 135, easing: 'ease-out' })
    if (back.disabled && document.activeElement === back) next.focus({ preventScroll: true })
  }
  function locate() {
    const anchor = form.querySelector('.bar')!.getBoundingClientRect()
    const width = panel.offsetWidth
    const gap = 10
    const left = Math.max(gap, Math.min(anchor.left, innerWidth - width - gap))
    const top = anchor.bottom + gap
    panel.style.left = left + 'px'
    panel.style.top =
      (top >= gap && top + panel.offsetHeight <= innerHeight - gap
        ? top
        : Math.max(gap, (innerHeight - panel.offsetHeight) / 2)) + 'px'
  }
  function open(key: Side) {
    if (panel.open) return
    const draft = form.dataset.draftArrival
    delete form.dataset.draftArrival
    first = draft || (from.value >= today ? from.value : '')
    last = !draft && to.value > today ? to.value : ''
    side = opened = key
    cursor =
      selected(side) || (side === 'departure' ? shift(first || today, 1) : last ? shift(last, -1) : today)
    view = start(cursor)
    trigger(key).setAttribute('aria-expanded', 'true')
    draw(false)
    document.documentElement.style.setProperty(
      '--scrollbar-gap',
      Math.max(0, innerWidth - document.documentElement.clientWidth) + 'px',
    )
    panel.showModal()
    locate()
    focusDay()
  }
  for (const key of sides) {
    trigger(key).onclick = () => open(key)
    tab(key).onclick = () => {
      side = opened = key
      cursor =
        selected(key) || (key === 'departure' ? shift(first || today, 1) : last ? shift(last, -1) : today)
      draw()
    }
  }
  let swipedAt = -Infinity
  let origin: { x: number; y: number } | undefined
  months.addEventListener(
    'touchstart',
    (event) => {
      origin =
        event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : undefined
    },
    { passive: true },
  )
  months.addEventListener('touchcancel', () => {
    origin = undefined
  })
  months.addEventListener(
    'touchend',
    (event) => {
      const point = event.changedTouches[0]
      const firstTouch = origin
      origin = undefined
      if (!firstTouch || !point || event.touches.length) return
      const dx = point.clientX - firstTouch.x
      const dy = point.clientY - firstTouch.y
      // Some mobile browsers suppress the click immediately after a fast swipe.
      // Consume only an unambiguous tap on the same day, never a drag or a pinch.
      if (event.cancelable && event.timeStamp - swipedAt < 500 && Math.hypot(dx, dy) < 10) {
        const cell =
          event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-day]') : null
        if (
          cell &&
          !cell.disabled &&
          cell.contains(document.elementFromPoint(point.clientX, point.clientY))
        ) {
          event.preventDefault()
          swipedAt = -Infinity
          cell.click()
          return
        }
      }
      if (Math.abs(dx) < 42 || Math.abs(dx) < 1.6 * Math.abs(dy)) return
      swipedAt = event.timeStamp
      if (event.cancelable) event.preventDefault()
      if (dx < 0 && !next.disabled) pageMonth(1)
      if (dx > 0 && !back.disabled) pageMonth(-1)
    },
    { passive: false },
  )
  back.onclick = () => pageMonth(-1)
  next.onclick = () => pageMonth(1)
  clear.onclick = () => {
    first = last = ''
    finish()
  }
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const rect = panel.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      panel.close()
  })
  panel.onclose = () => {
    if (!panel.open) {
      rates?.close()
      restore()
      document.documentElement.style.removeProperty('--scrollbar-gap')
    }
  }
  compact.addEventListener('change', () => {
    if (panel.open) {
      draw()
      locate()
    }
  })
  window.addEventListener('resize', () => {
    if (panel.open) locate()
  })
  get<HTMLButtonElement>('[type=submit]', form).addEventListener('click', (e) => {
    if (form.hasAttribute('data-compare') && !from.value && !to.value) {
      e.preventDefault()
      form.dispatchEvent(new Event('compare'))
      return
    }
    if (from.validity.valid && to.validity.valid) return
    e.preventDefault()
    open(from.validity.valid ? 'departure' : 'arrival')
  })
}

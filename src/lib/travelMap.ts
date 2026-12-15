interface Projection {
  originLatitude: number
  originLongitude: number
  metresPerDegreeLatitude: number
  metresPerDegreeLongitude: number
}
export interface Destination {
  id: string
  name: string
  lat: number
  lon: number
  regional: boolean
  theme: string
  distance: string
}
interface Point {
  x: number
  y: number
}
type Position = Point & { place: Destination }

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))
const home = 'haus'
const space = 50
const townCentre = { x: 640, y: 443 }

// Group nearby symbols in screen space, including exact coordinate matches.
// Keep the home or current destination as the anchor if it belongs to a group.
function cluster(points: Position[], current: string) {
  const result = points.map(({ x, y, place }) => ({ x, y, items: [place] }))
  const update = (group: (typeof result)[number]) => {
    const own = group.items.find((i) => i.id === current) ?? group.items.find((i) => i.id === home)
    if (own) {
      const anchor = points.find((p) => p.place === own)!
      group.x = anchor.x
      group.y = anchor.y
    }
  }
  for (let a = 0; a < result.length; a++) {
    const first = result[a]
    for (let b = a + 1; b < result.length; b++) {
      const second = result[b]
      if (Math.hypot(first.x - second.x, first.y - second.y) >= space) continue
      const total = first.items.length + second.items.length
      first.x = (first.x * first.items.length + second.x * second.items.length) / total
      first.y = (first.y * first.items.length + second.y * second.items.length) / total
      first.items.push(...second.items)
      update(first)
      result.splice(b, 1)
      a = -1
      break
    }
  }
  return result
}

type Camera = { x: number; y: number; factor: number }
const mapIcons = {
  haus: 'M3 11 12 3l9 8v10h-6v-7H9v7H3zM16 6V3h3v6',
  strand:
    'M21 13A9 9 0 0 0 3 6l18 7ZM8 8c2-3 5-5 7-5-3 1-3 5-3 7M14.7 2l-.4 1.5M11 9l-4 11M2 21c7-3 14-2 20 0',
  wasser: 'M12 2v13M5 12V6h14v6M6 17l-3-5 9-3 9 3-3 5M3 20q2 2 4.5 0t4.5 0 4.5 0 4.5 0',
  familie:
    'M14 20v-1a6 6 0 0 0-12 0v1M8 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 6a3 3 0 0 1 0 6m5 8v-1a5 5 0 0 0-5-5',
  regen: 'M7 15a5 5 0 1 1 1-10 6 6 0 0 1 11 3 3.5 3.5 0 0 1-1 7ZM9 18l-1 3M14 18l-1 3M19 18l-1 3',
  region: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM17 7l-3 7-7 3 3-7Z',
  hund: 'M7 15c2-1 2-5 5-5s3 4 5 5c4 3 1 7-2 6l-3-1-3 1c-3 1-6-3-2-6ZM5 10a1.6 2.2 0 1 1-3 0 1.6 2.2 0 1 1 3 0ZM10 5a1.6 2.4 0 1 1-3 0 1.6 2.4 0 1 1 3 0ZM17 5a1.6 2.4 0 1 1-3 0 1.6 2.4 0 1 1 3 0ZM22 10a1.6 2.2 0 1 1-3 0 1.6 2.2 0 1 1 3 0Z',
  bike: 'M10 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm12 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM6 16l4-8h5l-4 8H6M18 16 15 4h3M8 6h3',
  golf: 'M7 18V2l11 4-11 5M4 16c-6 3 1 6 7 6s13-5 0-6M16 13h.1',
  wave: 'M2 7q2 2 5 0t5 0 5 0 5 0M2 12q2 2 5 0t5 0 5 0 5 0M2 17q2 2 5 0t5 0 5 0 5 0',
  museum: 'M2 9h20L12 3Zm3 3v6m4.5-6v6m5-6v6m4.5-6v6M3 21h18',
  restaurant: 'M9 10V3M3 3v7q3 3 6 0M6 3v18M19 21V3c-3 0-5 7-5 10h5',
  sun: 'M5 15a7 7 0 0 1 14 0M2 16h20M6 20h12M12 2v2M3 6l2 2M21 6l-2 2',
}
const special: Record<string, keyof typeof mapIcons> = {
  haus: 'haus',
  rad: 'bike',
  golf: 'golf',
  museum: 'museum',
  landesmuseum: 'museum',
  fischbroetchen: 'restaurant',
  wassersport: 'wave',
  meerzeit: 'wave',
  sauna: 'wave',
  abend: 'sun',
}
export function travelIcon(id: string, theme: string) {
  const ns = 'http://www.w3.org/2000/svg'
  const icon = document.createElementNS(ns, 'svg'),
    path = document.createElementNS(ns, 'path')
  icon.setAttribute('viewBox', '0 0 24 24')
  icon.setAttribute('aria-hidden', 'true')
  icon.setAttribute('class', 'travel-glyph')
  path.setAttribute('d', mapIcons[special[id] ?? (theme as keyof typeof mapIcons)] ?? mapIcons.region)
  icon.append(path)
  return icon
}

export function travelMap(root: HTMLElement, places: Destination[], pick: (id: string) => void) {
  const get = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const canvas = get('[data-canvas]'),
    svg = get<SVGSVGElement>('[data-base]')
  const pins = get('[data-pins]'),
    labels = get('[data-labels]'),
    scale = get('[data-scale]')
  const plus = get<HTMLButtonElement>('[data-more]'),
    minus = get<HTMLButtonElement>('[data-less]')
  const choices = get('[data-map-choices]')
  const menu = get('[data-options]')
  const data = JSON.parse(svg.dataset.projection!) as Projection
  const base: Destination = {
    id: home,
    name: 'Haus Aquamarin',
    lat: data.originLatitude,
    lon: data.originLongitude,
    regional: false,
    theme: 'haus',
    distance: 'Große Tiefe 31',
  }
  const destinations = [base, ...places]
  const projected = new Map(
    destinations.map((p) => [
      p.id,
      {
        x: (p.lon - data.originLongitude) * data.metresPerDegreeLongitude,
        y: (data.originLatitude - p.lat) * data.metresPerDegreeLatitude,
      },
    ]),
  )
  const project = (p: Destination) => projected.get(p.id)!
  let active = '',
    visible = [...destinations],
    width = 0,
    height = 0
  let camera: Camera = { ...townCentre, factor: 1 },
    mode: 'town' | 'fit' | 'free' = 'town'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const plot = () => ({ x: width / 2, y: height / 2 + 26 })
  const availableWidth = () => Math.max(1, width - 62)
  const availableHeight = () => Math.max(1, height - 130)
  const localScale = () => Math.min(availableWidth() / 2450, availableHeight() / 1770)
  const editScale = (step: number) =>
    clamp(step, Math.max(0.002, Math.min(availableWidth() / 15100, availableHeight() / 23100)), 1.6)
  const screen = (p: Point) => ({
    x: (p.x - camera.x) * camera.factor + plot().x,
    y: (p.y - camera.y) * camera.factor + plot().y,
  })
  const world = (p: Point, c = camera) => ({
    x: c.x + (p.x - plot().x) / c.factor,
    y: c.y + (p.y - plot().y) / c.factor,
  })
  const limit = (v: Camera) => ({
    x: clamp(v.x, -900, 15200),
    y: clamp(v.y, -7800, 15400),
    factor: editScale(v.factor),
  })
  const locate = (el: HTMLElement, p: Point) => {
    el.style.left = p.x + 'px'
    el.style.top = p.y + 'px'
  }
  function target() {
    if (mode === 'free') return camera
    if (mode === 'town') return { ...townCentre, factor: localScale() }
    const x = visible.map((p) => project(p).x),
      y = visible.map((p) => project(p).y)
    return {
      x: (Math.min(...x) + Math.max(...x)) / 2,
      y: (Math.min(...y) + Math.max(...y)) / 2,
      factor: Math.min(
        availableWidth() / Math.max(950, Math.max(...x) - Math.min(...x)),
        availableHeight() / Math.max(800, Math.max(...y) - Math.min(...y)),
      ),
    }
  }
  let anchor: HTMLButtonElement | null = null
  let fixed = false
  let hoverTimer: number | undefined
  let leaveTimer: number | undefined
  function cancelTimers() {
    clearTimeout(hoverTimer)
    clearTimeout(leaveTimer)
  }
  function dismiss(restore = false) {
    cancelTimers()
    if (!anchor) return
    const marker = anchor
    anchor = null
    fixed = false
    marker.setAttribute('aria-expanded', 'false')
    choices.hidden = true
    if (restore) marker.focus({ preventScroll: true })
  }
  function leave() {
    cancelTimers()
    if (!fixed) leaveTimer = window.setTimeout(() => dismiss(), 260)
  }
  function align(marker: HTMLButtonElement, pointer?: Point) {
    // Keep the list still while crossing from the marker to a link. Prefer the
    // side beside the cursor, then use space above or below on narrow maps.
    const bounds = canvas.getBoundingClientRect()
    const pin = marker.getBoundingClientRect()
    const x = pin.left + pin.width / 2 - bounds.left
    const y = pin.top + pin.height / 2 - bounds.top
    const inset = 8,
      gap = pin.width / 2 + 9
    const sideRoom = Math.floor(Math.max(x, width - x) - gap - inset)
    const horizontal = sideRoom >= 218
    choices.style.maxWidth = horizontal ? sideRoom + 'px' : ''
    const w = choices.offsetWidth
    const toolbar = get('.travel-map-tools').getBoundingClientRect().bottom - bounds.top + inset
    const strip = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const start = horizontal
      ? clamp(strip - bounds.top + inset, toolbar, Math.max(toolbar, Math.min(height - 150, y - 24)))
      : Math.min(toolbar, Math.max(inset, y - gap - 145))
    const end = horizontal
      ? clamp(
          innerHeight - bounds.top - inset,
          Math.min(height - inset, Math.max(y + 24, start + 140)),
          height - inset,
        )
      : height - inset
    const above = y - gap - start,
      below = end - y - gap
    const side = horizontal ? (x < width / 2 ? 'right' : 'left') : below >= above ? 'below' : 'above'
    const room = horizontal ? end - start : Math.max(above, below)
    choices.toggleAttribute('data-compact', room < 210)
    choices.style.maxHeight = Math.floor(Math.min(326, room)) + 'px'
    const h = choices.offsetHeight
    const left = horizontal
      ? side === 'right'
        ? x + gap
        : x - gap - w
      : clamp((pointer?.x ?? x) - w / 2, inset, width - w - inset)
    const top = horizontal
      ? clamp((pointer?.y ?? y) - Math.min(75, h / 2), start, end - h)
      : side === 'below'
        ? y + gap
        : y - gap - h
    choices.dataset.side = side
    const arrow = horizontal ? clamp(y - top, 16, h - 16) : clamp(x - left, 16, w - 16)
    choices.style.setProperty('--tip', arrow + 'px')
    locate(choices, { x: left, y: top })
  }
  function groupChoice(marker: HTMLButtonElement, items: Destination[], lock: boolean, pointer?: Point) {
    cancelTimers()
    if (anchor !== marker) {
      dismiss()
      anchor = marker
      marker.setAttribute('aria-expanded', 'true')
      choices.hidden = false
      get('.travel-group-head').hidden = items.length === 1
      get('[data-place-count]').textContent = String(items.length)
      menu.replaceChildren()
      for (const item of items) {
        const option = document.createElement('button')
        option.type = 'button'
        option.dataset.option = item.id
        if (item.id === active) option.setAttribute('aria-current', 'location')
        const copy = document.createElement('span'),
          dist = document.createElement('small')
        copy.textContent = item.name
        dist.textContent = item.distance
        copy.append(dist)
        option.append(travelIcon(item.id, item.theme), copy)
        option.onclick = () => {
          dismiss()
          pick(item.id)
        }
        menu.append(option)
      }
      menu.scrollTop = 0
      align(marker, pointer)
    }
    fixed = lock
    if (lock && !pointer) menu.querySelector('button')!.focus({ preventScroll: true })
  }
  get('[data-close]').onclick = () => dismiss(true)
  choices.onpointerenter = cancelTimers
  choices.onpointerleave = leave
  choices.addEventListener('focusin', () => {
    cancelTimers()
    fixed = true
  })
  menu.onkeydown = (e) => {
    const buttons = Array.from(menu.querySelectorAll('button'))
    const i = buttons.indexOf(e.target as HTMLButtonElement),
      n = buttons.length
    const next = (
      { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 } as Record<string, number>
    )[e.key]
    if (next === undefined) return
    e.preventDefault()
    buttons[next].focus()
  }
  function outside(e: Event) {
    if (!choices.contains(e.target as Node) && !anchor?.contains(e.target as Node)) dismiss()
  }
  document.addEventListener('pointerdown', outside, true)
  document.addEventListener('focusin', outside)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !anchor) return
    e.preventDefault()
    dismiss(choices.contains(document.activeElement))
  })
  const markerCache = new Map<string, HTMLButtonElement>()
  function mapButton(items: Destination[]) {
    const id = items.map((p) => p.id).join('-')
    const known = markerCache.get(id)
    if (known) return known
    const marker = document.createElement('button')
    marker.type = 'button'
    marker.className = 'travel-pin'
    marker.dataset.pin = items[0].id
    const hasHome = items.some((i) => i.id === home)
    const title =
      items.length === 1
        ? items[0].name
        : pins.dataset.group + ' · ' + items.length + ' · ' + items.map((i) => i.name).join(', ')
    marker.setAttribute('aria-label', title)
    marker.setAttribute('aria-controls', choices.id)
    marker.setAttribute('aria-expanded', 'false')
    marker.onpointerenter = (e) => {
      if (e.pointerType !== 'mouse' || e.buttons || fixed || motionTarget || dragged) return
      cancelTimers()
      hoverTimer = window.setTimeout(() => {
        if (marker.isConnected && !fixed && !motionTarget && !gesture)
          groupChoice(marker, items, false, cursor(e))
      }, 110)
    }
    marker.onpointerleave = leave
    if (hasHome) marker.classList.add('travel-house')
    if (items.length === 1 || hasHome) marker.append(travelIcon(items[0].id, items[0].theme))
    if (items.length === 1)
      marker.onclick = () => {
        dismiss()
        pick(items[0].id)
      }
    else {
      marker.dataset.cluster = String(items.length)
      const badge = document.createElement('span')
      badge.textContent = String(items.length)
      marker.append(badge)
      marker.onclick = (e) => {
        if (fixed && marker === anchor) dismiss()
        else groupChoice(marker, items, true, e.detail ? cursor(e) : undefined)
      }
    }
    markerCache.set(id, marker)
    return marker
  }
  function paint(inMotion = false) {
    const { factor } = camera
    const corner = world({ x: 0, y: 0 })
    svg.setAttribute('viewBox', [corner.x, corner.y, width / factor, height / factor].join(' '))
    svg.classList.toggle('travel-far', factor < 0.064)
    const metres = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10].find((m) => m * factor < width * 0.28) ?? 10
    scale.style.width = Math.round(metres * factor) + 'px'
    const scaleLabel = metres >= 1000 ? metres / 1000 + ' km' : metres + ' m'
    if (scale.textContent !== scaleLabel) scale.textContent = scaleLabel
    plus.disabled = factor >= editScale(Infinity)
    minus.disabled = factor <= editScale(0)
    get('[data-town]').setAttribute('aria-pressed', String(mode === 'town'))
    get('[data-fit]').setAttribute('aria-pressed', String(mode === 'fit'))
    const points = visible.map((place) => ({ place, ...screen(project(place)) }))
    const clusters = cluster(
      points.filter((p) => p.x >= 23 && p.y >= 24 && p.x <= width - 23 && p.y <= height - 23),
      active,
    )
    const previous = pins.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.pin
      : null
    const current = new Set<HTMLButtonElement>()
    const cWidth = controlsWidth
    const topControls = { x: 10 + cWidth / 2, y: 32, width: cWidth + 14, height: 58 }
    const zoomControls = { x: width - 54, y: 32, width: 102, height: 58 }
    const overlaps = (r: typeof topControls, p: Point, w: number, h: number) =>
      Math.abs(r.x - p.x) < (r.width + w) / 2 && Math.abs(r.y - p.y) < (r.height + h) / 2
    const groups = clusters.filter(
      (g) => !overlaps(topControls, g, 44, 44) && !overlaps(zoomControls, g, 44, 44),
    )
    const obstacles = groups.map((g) => ({ x: g.x, y: g.y, width: space, height: space }))
    for (const g of groups) {
      const marker = mapButton(g.items)
      if (g.items.some((p) => p.id === active)) marker.setAttribute('aria-current', 'location')
      else marker.removeAttribute('aria-current')
      locate(marker, g)
      if (!marker.isConnected) pins.append(marker)
      current.add(marker)
    }
    for (const marker of Array.from(pins.children))
      if (!current.has(marker as HTMLButtonElement)) marker.remove()
    if (previous && !pins.contains(document.activeElement))
      (pins.querySelector<HTMLElement>('[data-pin="' + previous + '"]') ?? canvas).focus({
        preventScroll: true,
      })
    if (inMotion) {
      labels.hidden = true
      return
    }
    labels.hidden = false
    obstacles.push(topControls, zoomControls, {
      x: scale.offsetWidth / 2 + 14,
      y: height - 18,
      width: Math.max(50, scale.offsetWidth) + 10,
      height: 32,
    })
    labels.replaceChildren()
    const caption = (label: string, rect: Point, kind: string, offsets = [0]) => {
      const el = document.createElement('span')
      el.textContent = label
      el.className = 'travel-caption ' + kind
      labels.append(el)
      const size = { width: el.offsetWidth + 10, height: el.offsetHeight + 6 }
      const x = clamp(rect.x, size.width / 2, width - size.width / 2)
      if (Math.abs(x - rect.x) > size.width * 0.42 || size.width > width) {
        el.remove()
        return
      }
      for (const dy of offsets) {
        const y = rect.y + dy
        if (y < size.height / 2 || y > height - size.height / 2) continue
        if (
          obstacles.some(
            (o) =>
              Math.abs(o.x - x) < (o.width + size.width) / 2 &&
              Math.abs(o.y - y) < (o.height + size.height) / 2,
          )
        )
          continue
        locate(el, { x, y })
        obstacles.push({ x, y, ...size })
        return
      }
      el.remove()
    }
    const main = groups.find((g) => g.items.some((i) => i.id === active))
    const house = groups.find((g) => g.items.some((i) => i.id === home))
    if (house) caption('Haus Aquamarin', house, 'house-label', [-44, 44])
    if (main && active !== home)
      caption(places.find((p) => p.id === active)!.name, main, 'current-label', [44, -44])
    caption('Büsum', screen({ x: 930, y: 180 }), 'town-label')
    if (factor >= 0.064) {
      caption('Perlebucht', screen({ x: -620, y: 570 }), 'sea-label')
      caption(labels.dataset.harbour!, screen({ x: 1200, y: 1400 }), 'sea-label')
      caption(labels.dataset.sea!, screen({ x: 0, y: 1320 }), 'sea-label')
    } else {
      caption(labels.dataset.sea!, screen({ x: -2000, y: 6100 }), 'sea-label')
      for (const [id, title] of [
        ['kohlosseum', 'Wesselburen'],
        ['landesmuseum', 'Meldorf'],
        ['seehundstation', 'Friedrichskoog'],
      ]) {
        const target = groups.find((g) => g.items.some((i) => i.id === id))
        if (target) caption(title, target, 'town-label', [44, -44])
      }
    }
  }
  let controlsWidth = 0
  let frame = 0,
    motionTarget: Camera | null = null
  function stop() {
    cancelAnimationFrame(frame)
    motionTarget = null
    frame = 0
  }
  function move(next: Camera, animate = true) {
    dismiss()
    stop()
    const end = limit(next)
    const start = camera
    const gap = Math.hypot(end.x - start.x, end.y - start.y) * Math.min(end.factor, start.factor)
    const ratio = end.factor / start.factor
    if (!animate || reduced.matches || document.hidden || (gap < 0.5 && Math.abs(1 - ratio) < 0.001)) {
      camera = end
      paint()
      return
    }
    motionTarget = end
    const since = performance.now()
    const duration = clamp(215 + gap * 0.36 + Math.abs(Math.log(ratio)) * 60, 210, 520)
    const tick = (time: number) => {
      const elapsed = clamp((time - since) / duration, 0, 1)
      if (elapsed >= 1 || document.hidden) {
        camera = end
        stop()
        paint()
        return
      }
      const k = elapsed * elapsed * (3 - 2 * elapsed)
      // Interpolate the midpoint in projected space so close-ups pan continuously into regional views.
      const factor = start.factor * ratio ** k
      const offset = ratio === 1 ? k : (1 - 1 / ratio ** k) / (1 - 1 / ratio)
      camera = { x: start.x + (end.x - start.x) * offset, y: start.y + (end.y - start.y) * offset, factor }
      paint(true)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  function draw() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    controlsWidth = get('.travel-modes').offsetWidth
    move(target(), false)
  }
  function zoom(multiplier: number, anchor = plot()) {
    mode = 'free'
    const from = motionTarget ?? camera
    const fixed = world(anchor, from)
    const factor = editScale(from.factor * multiplier)
    move({ x: fixed.x - (anchor.x - plot().x) / factor, y: fixed.y - (anchor.y - plot().y) / factor, factor })
  }
  plus.onclick = () => zoom(1.7)
  minus.onclick = () => zoom(1 / 1.7)
  get('[data-fit]').onclick = () => {
    mode = 'fit'
    move(target())
  }
  get('[data-town]').onclick = () => {
    mode = 'town'
    move(target())
  }
  canvas.onkeydown = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    if (['+', '-', '='].includes(e.key)) {
      e.preventDefault()
      zoom(e.key === '-' ? 1 / 1.7 : 1.7)
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      mode = 'free'
      const next = { ...(motionTarget ?? camera) }
      const shift = 0.22 / next.factor
      if (e.key === 'ArrowRight') next.x += width * shift
      if (e.key === 'ArrowLeft') next.x -= width * shift
      if (e.key === 'ArrowDown') next.y += height * shift
      if (e.key === 'ArrowUp') next.y -= height * shift
      move(next)
    }
  }
  const cursor = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }
  canvas.ondblclick = (e) => {
    if (!(e.target as Element).closest('button')) zoom(e.shiftKey ? 1 / 1.7 : 1.7, cursor(e))
  }
  // Preserve page scrolling and browser zoom. Trackpad zoom is opt-in with a focused canvas.
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey || !canvas.matches(':focus') || !e.deltaY) return
      e.preventDefault()
      zoom(Math.exp(clamp(-e.deltaY * (e.deltaMode === 0 ? 0.004 : 0.05), -0.45, 0.45)), cursor(e))
    },
    { passive: false },
  )
  const touches = new Map<number, Point>()
  type Gesture = { start: Camera; centre: Point; distance: number }
  let gesture: Gesture | null = null
  let dragged = false
  function touchState() {
    const [a, b] = Array.from(touches.values())
    return b
      ? {
          centre: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
        }
      : { centre: a, distance: 1 }
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || touches.size >= 2) return
    if (!touches.size) dragged = false
    touches.set(e.pointerId, cursor(e))
    gesture = { start: camera, ...touchState() }
  }
  canvas.onpointermove = (e) => {
    if (!gesture || !touches.has(e.pointerId)) return
    if (e.buttons === 0 && e.pointerType === 'mouse') {
      endGesture(e)
      return
    }
    touches.set(e.pointerId, cursor(e))
    const now = touchState()
    if (
      !dragged &&
      touches.size === 1 &&
      Math.hypot(now.centre.x - gesture.centre.x, now.centre.y - gesture.centre.y) < 4
    )
      return
    if (!dragged) {
      dismiss()
      stop()
      dragged = true
      for (const id of touches.keys()) canvas.setPointerCapture(id)
    }
    mode = 'free'
    const from = world(gesture.centre, gesture.start)
    const factor = editScale((gesture.start.factor * now.distance) / gesture.distance)
    camera = limit({
      x: from.x - (now.centre.x - plot().x) / factor,
      y: from.y - (now.centre.y - plot().y) / factor,
      factor,
    })
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        paint(true)
      })
  }
  function endGesture(e: PointerEvent) {
    if (!touches.delete(e.pointerId)) return
    gesture = touches.size ? { start: camera, ...touchState() } : null
    if (!gesture && dragged) {
      stop()
      paint()
      window.setTimeout(() => {
        if (!touches.size) dragged = false
      }, 0)
    }
  }
  canvas.onpointerup = canvas.onpointercancel = endGesture
  canvas.onlostpointercapture = (e) => {
    if (e.target === canvas) endGesture(e)
  }
  canvas.onpointerleave = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) endGesture(e)
  }
  canvas.addEventListener(
    'click',
    (e) => {
      if (dragged && e.detail) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    true,
  )
  new ResizeObserver(draw).observe(canvas)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && motionTarget) move(motionTarget, false)
  })
  get('[data-download]').onclick = () => {
    const paths = Object.fromEntries(
      [...svg.querySelectorAll('path')].map((p) => [p.dataset.layer, p.getAttribute('d')]),
    )
    const file = JSON.stringify({ ...data, format: 'SVG paths in metres east and south of origin', paths })
    const anchor = document.createElement('a')
    anchor.download = 'buesum-osm-odbl.json'
    anchor.href = URL.createObjectURL(new Blob([file], { type: 'application/json' }))
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(anchor.href), 10000)
  }
  return {
    dismiss,
    view(ids: Set<string>, id: string, focus: boolean, animate: boolean) {
      visible = destinations.filter((p) => ids.has(p.id) || p.id === home)
      active = id
      const selected = visible.find((p) => p.id === id)!
      mode = focus ? 'free' : ids.size !== places.length ? 'fit' : 'town'
      if (!canvas.clientWidth) return
      const factor = selected.regional ? 0.045 : Math.max(localScale() * 1.7, 0.28)
      const next = focus ? { ...project(selected), factor } : target()
      move(next, animate)
    },
    draw,
  }
}

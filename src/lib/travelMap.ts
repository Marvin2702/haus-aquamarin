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

export function travelMap(root: HTMLElement, places: Destination[], pick: (id: string) => void) {
  const get = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const canvas = get('[data-canvas]')
  const svg = get<SVGSVGElement>('[data-base]')
  const pins = get('[data-pins]'),
    labels = get('[data-labels]'),
    scale = get('[data-scale]')
  const plus = get<HTMLButtonElement>('[data-more]'),
    minus = get<HTMLButtonElement>('[data-less]')
  const popup = get<HTMLDialogElement>('[data-popup]')
  const data = JSON.parse(svg.dataset.projection!) as Projection
  const base: Destination = {
    id: home,
    name: 'Haus Aquamarin',
    lat: data.originLatitude,
    lon: data.originLongitude,
    regional: false,
  }
  const destinations = [base, ...places]
  const project = ({ lat, lon }: Destination) => ({
    x: (lon - data.originLongitude) * data.metresPerDegreeLongitude,
    y: (data.originLatitude - lat) * data.metresPerDegreeLatitude,
  })
  let active = '',
    visible = [...destinations],
    centre = { ...townCentre },
    factor = 1
  let width = 0,
    height = 0,
    mode: 'town' | 'fit' | 'free' = 'town'
  const pad = 34
  const localScale = () => Math.min((width - 2 * pad) / 2450, (height - 2 * pad) / 1770)
  const editScale = (step: number) =>
    clamp(step, Math.max(0.002, Math.min((width - 2 * pad) / 15100, (height - 2 * pad) / 23100)), 1.6)
  const screen = (p: Point) => ({
    x: (p.x - centre.x) * factor + width / 2,
    y: (p.y - centre.y) * factor + height / 2,
  })
  const locate = (el: HTMLElement, p: Point) => {
    el.style.left = p.x + 'px'
    el.style.top = p.y + 'px'
  }
  function fitPoints() {
    const x = visible.map((p) => project(p).x)
    const y = visible.map((p) => project(p).y)
    centre = { x: (Math.min(...x) + Math.max(...x)) / 2, y: (Math.min(...y) + Math.max(...y)) / 2 }
    factor = editScale(
      Math.min(
        (width - 2 * pad) / Math.max(950, Math.max(...x) - Math.min(...x)),
        (height - 2 * pad) / Math.max(800, Math.max(...y) - Math.min(...y)),
      ),
    )
  }
  function groupChoice(items: Destination[]) {
    const menu = get('[data-options]')
    menu.replaceChildren()
    for (const item of items) {
      const option = document.createElement('button')
      option.type = 'button'
      option.dataset.option = item.id
      option.textContent = item.name
      option.onclick = () => {
        popup.close()
        pick(item.id)
      }
      menu.append(option)
    }
    popup.showModal()
    menu.querySelector('button')!.focus()
    popup.scrollTop = 0
  }
  get('[data-close]').onclick = () => popup.close()
  function draw() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (mode === 'town') {
      centre = { ...townCentre }
      factor = localScale()
    }
    if (mode === 'fit') fitPoints()
    centre.x = clamp(centre.x, -900, 15200)
    centre.y = clamp(centre.y, -7800, 15400)
    const w = width / factor,
      h = height / factor
    svg.setAttribute('viewBox', [centre.x - w / 2, centre.y - h / 2, w, h].join(' '))
    svg.classList.toggle('travel-far', factor < 0.064)
    const metres = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10].find((m) => m * factor < width * 0.28) ?? 10
    scale.style.width = Math.round(metres * factor) + 'px'
    scale.textContent = metres >= 1000 ? metres / 1000 + ' km' : metres + ' m'
    plus.disabled = factor >= editScale(Infinity)
    minus.disabled = factor <= editScale(0)
    const projected = visible.map((place) => ({ place, ...screen(project(place)) }))
    const groups = cluster(
      projected.filter((p) => p.x >= 23 && p.y >= 23 && p.x <= width - 23 && p.y <= height - 23),
      active,
    )
    const previous = pins.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.pin
      : null
    pins.replaceChildren()
    const obstacles = groups.map((g) => ({ x: g.x, y: g.y, width: space, height: space }))
    obstacles.push(
      { x: width - 18, y: 23, width: 30, height: 48 },
      {
        x: scale.offsetWidth / 2 + 14,
        y: height - 18,
        width: Math.max(50, scale.offsetWidth) + 10,
        height: 32,
      },
    )
    for (const g of groups) {
      const marker = document.createElement('button')
      const chosen = g.items.some((i) => i.id === active)
      const hasHome = g.items.some((i) => i.id === home)
      const title =
        g.items.length === 1
          ? g.items[0].name
          : pins.dataset.group + ' · ' + g.items.length + ' · ' + g.items.map((i) => i.name).join(', ')
      marker.type = 'button'
      marker.className = 'travel-pin'
      marker.dataset.pin = g.items[0].id
      marker.title = title
      marker.setAttribute('aria-label', title)
      if (chosen) marker.setAttribute('aria-current', 'location')
      if (hasHome) marker.classList.add('travel-house')
      if (g.items.length === 1) {
        marker.onclick = () => pick(g.items[0].id)
      } else {
        marker.dataset.cluster = String(g.items.length)
        marker.setAttribute('aria-haspopup', 'dialog')
        const badge = document.createElement('span')
        badge.textContent = String(g.items.length)
        marker.append(badge)
        marker.onclick = () => groupChoice(g.items)
      }
      locate(marker, g)
      pins.append(marker)
    }
    if (previous)
      (pins.querySelector<HTMLElement>('[data-pin="' + previous + '"]') ?? canvas).focus({
        preventScroll: true,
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
  function zoom(multiplier: number) {
    mode = 'free'
    factor = editScale(factor * multiplier)
    draw()
  }
  plus.onclick = () => zoom(1.7)
  minus.onclick = () => zoom(1 / 1.7)
  get('[data-fit]').onclick = () => {
    mode = 'fit'
    draw()
  }
  get('[data-town]').onclick = () => {
    mode = 'town'
    draw()
  }
  canvas.onkeydown = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === '+' || e.key === '-' || e.key === '=') {
      e.preventDefault()
      zoom(e.key === '-' ? 1 / 1.7 : 1.7)
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      mode = 'free'
      if (e.key === 'ArrowRight') centre.x += (width * 0.23) / factor
      if (e.key === 'ArrowLeft') centre.x -= (width * 0.23) / factor
      if (e.key === 'ArrowDown') centre.y += (height * 0.23) / factor
      if (e.key === 'ArrowUp') centre.y -= (height * 0.23) / factor
      draw()
    }
  }
  let drag: { id: number; x: number; y: number; start: Point } | null = null
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('button')) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: centre }
  }
  let motion = 0
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    mode = 'free'
    centre = {
      x: drag.start.x + (drag.x - e.clientX) / factor,
      y: drag.start.y + (drag.y - e.clientY) / factor,
    }
    if (!motion)
      motion = requestAnimationFrame(() => {
        motion = 0
        draw()
      })
  }
  canvas.onlostpointercapture = () => {
    drag = null
  }
  new ResizeObserver(draw).observe(canvas)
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
    view(ids: Set<string>, id: string, focus: boolean) {
      visible = destinations.filter((p) => ids.has(p.id) || p.id === home)
      active = id
      const selected = visible.find((p) => p.id === id)!
      const filtered = ids.size !== places.length
      mode = focus ? 'free' : filtered ? 'fit' : 'town'
      if (focus) {
        centre = project(selected)
        factor = selected.regional ? 0.045 : Math.max(localScale() * 1.7, 0.28)
      }
      draw()
    },
    draw,
  }
}

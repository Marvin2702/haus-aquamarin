type Point = { x: number; y: number }

// Keep tap targets separate at each viewport width. Thin leaders join displaced
// numbers to their actual geographic points, never to the starting address.
function separate(spot: Point, occupied: Point[], width: number, height: number, home: Point) {
  for (let radius = 0; radius < Math.max(width, height); radius += 5) {
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * i) / 12
      const x = spot.x + radius * Math.cos(angle)
      const y = spot.y + radius * Math.sin(angle)
      if (x < 23 || x > width - 23 || y < 24 || y > height - 46) continue
      if (x > width - 60 && y < 75) continue
      if (Math.abs(home.x - x) < 85 && y > home.y - 63 && y < home.y - 2) continue
      if (occupied.every((p) => Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) >= 46)) return { x, y }
    }
  }
  return spot
}

export function installWalkingMap(section: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string, root: Element = section) =>
    root.querySelector<T>(selector)!
  const options = get('.walking-options')
  const filters = Array.from(options.querySelectorAll<HTMLButtonElement>('[data-limit]'))
  const groups = Array.from(section.querySelectorAll<HTMLElement>('[data-walk-group]'))
  const list = get('.walking-list')
  const panel = get('.walking-panel')
  const frame = get('.walking-frame')
  const base = frame.querySelector<SVGSVGElement>('.walking-base')!
  const leaders = frame.querySelector<SVGSVGElement>('.walking-leaders')!
  const home = get('.walking-origin')
  const scale = get('.walking-scale')
  const route = get<HTMLAnchorElement>('[data-walk-route]')
  const entries = Array.from(list.querySelectorAll<HTMLAnchorElement>('[data-walk-stop]'), (row) => ({
    id: row.dataset.walkStop!,
    group: row.closest<HTMLElement>('[data-walk-group]')!.dataset.walkGroup!,
    point: { x: Number(row.dataset.x), y: Number(row.dataset.y) },
    pin: get<HTMLButtonElement>('[data-walk-pin="' + row.dataset.walkStop + '"]'),
    row,
    href: row.href,
  }))
  const last = new Map<string, string>()
  let limit = ''
  function position(node: HTMLElement, p: Point) {
    node.style.left = p.x + 'px'
    node.style.top = p.y + 'px'
  }

  function draw() {
    const w = frame.clientWidth,
      h = frame.clientHeight
    if (!w || !h || !limit) return
    const active = entries.filter((item) => item.group === limit)
    const xs = [0, ...active.map(({ point }) => point.x)]
    const ys = [0, ...active.map(({ point }) => point.y)]
    const left = Math.min(...xs),
      right = Math.max(...xs),
      top = Math.min(...ys),
      bottom = Math.max(...ys)
    const units = Math.max((right - left) / (w - 104), (bottom - top) / (h - 120))
    const vx = (left + right - w * units) / 2,
      vy = (top + bottom - h * units) / 2
    base.setAttribute('viewBox', [vx, vy, w * units, h * units].join(' '))
    const project = ({ x, y }: Point) => ({ x: (x - vx) / units, y: (y - vy) / units })
    const start = project({ x: 0, y: 0 })
    position(home, start)
    home.style.setProperty('--shift', Math.max(0, 66 - start.x) + 'px')
    const occupied = [start]
    leaders.replaceChildren()
    const ns = 'http://www.w3.org/2000/svg'
    for (const entry of active) {
      const site = project(entry.point)
      const mark = separate(site, occupied, w, h, start)
      occupied.push(mark)
      position(entry.pin, mark)
      if (Math.hypot(site.x - mark.x, site.y - mark.y) < 16) continue
      const line = document.createElementNS(ns, 'line')
      line.setAttribute('x1', String(site.x))
      line.setAttribute('y1', String(site.y))
      line.setAttribute('x2', String(mark.x))
      line.setAttribute('y2', String(mark.y))
      const dot = document.createElementNS(ns, 'circle')
      dot.setAttribute('cx', String(site.x))
      dot.setAttribute('cy', String(site.y))
      dot.setAttribute('r', '3')
      leaders.append(line, dot)
    }
    const metres = [1000, 500, 250, 100, 50, 25].find((m) => m / units <= Math.min(w * 0.27, 105)) ?? 25
    scale.style.width = metres / units + 'px'
    scale.textContent = metres === 1000 ? '1 km' : metres + ' m'
  }
  function select(id: string, source: 'pin' | 'list' | 'group') {
    const selected = entries.find((e) => e.id === id)!
    last.set(limit, id)
    for (const item of entries) {
      const on = item === selected
      item.pin.setAttribute('aria-pressed', String(on))
      item.row.setAttribute('aria-pressed', String(on))
    }
    const row = selected.row
    get('[data-walk-name]').textContent = get('.walking-name', row).textContent
    get('[data-walk-time]').textContent =
      get('.walking-distance', row).textContent + ' · ' + get('strong', row).textContent
    route.href = selected.href
    if (source !== 'list') {
      if (source === 'group') list.scrollTop = 0
      const rect = row.getBoundingClientRect(),
        box = list.getBoundingClientRect()
      if (rect.top < box.top || rect.bottom > box.bottom)
        list.scrollTop += rect.top - box.top - (list.clientHeight - rect.height) / 2
    } else if (frame.getBoundingClientRect().top < 0) {
      frame.scrollIntoView({
        block: 'start',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
  }
  function choose(filter: HTMLButtonElement) {
    if (limit === filter.dataset.limit) return
    limit = filter.dataset.limit!
    for (const option of filters) option.setAttribute('aria-pressed', String(filter === option))
    for (const item of entries) item.pin.hidden = item.group !== limit
    for (const group of groups) group.hidden = group.dataset.walkGroup !== limit
    select(last.get(limit) ?? filter.dataset.initial!, 'group')
    draw()
  }
  for (const entry of entries) {
    const { row, pin, id } = entry
    // With scripts disabled each destination remains an ordinary directions link.
    row.removeAttribute('href')
    row.removeAttribute('target')
    row.setAttribute('role', 'button')
    row.setAttribute('aria-controls', 'walking-map')
    row.tabIndex = 0
    row.onclick = () => select(id, 'list')
    row.onkeydown = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        row.click()
      }
    }
    pin.onclick = () => select(id, 'pin')
  }
  for (const filter of filters) filter.onclick = () => choose(filter)
  section.classList.add('is-interactive')
  options.hidden = false
  panel.hidden = false
  choose(filters[0])
  new ResizeObserver(draw).observe(frame)
}

import { extrasCents, limits, type Trip } from './contract'
import { extraEuro, extraKeys, extrasCopy } from './extras-copy'
import { get, lang } from './browser'

const copy = extrasCopy(lang)
type Extra = (typeof extraKeys)[number]
type Party = Pick<Trip, 'adults' | 'teens' | 'children'>
const euro = (cents: number) => extraEuro(lang, cents)
const guests = ({ adults, teens, children }: Party) => adults + teens + children

// One editor for search and checkout. Quantities remain local until the guest accepts.
function createEditor(parent: HTMLElement, count: () => number) {
  const area = get('[data-extras]', parent)
  const input = (key: Extra) => get<HTMLSelectElement>('[name=' + key + ']', area)
  const note = get('[data-extra-note]', area)
  const clear = get<HTMLButtonElement>('[data-extra-clear]', area)
  const bundle = get<HTMLButtonElement>('[data-extra-bundle]', area)
  const sum = get('[data-extras-total]', parent)
  const summary = parent.querySelector<HTMLElement>('[data-extras-summary]')
  const maximum = (key: Extra) => (key === 'linen' ? Math.min(count(), limits.linen) : limits[key])
  const quantity = (key: Extra) => Number(input(key).value)
  const choices = extraKeys.map((key) => {
    const row = get('[data-extra=' + key + ']', area)
    const adjust = (by: number) => {
      const field = input(key)
      field.value = String(Math.max(0, Math.min(maximum(key), quantity(key) + by)))
      field.dispatchEvent(new Event('change', { bubbles: true }))
    }
    const dec = get<HTMLButtonElement>('[data-adjust-extra="-1"]', row)
    const inc = get<HTMLButtonElement>('[data-adjust-extra="1"]', row)
    const toggle = get<HTMLButtonElement>('.extra-heading', row)
    toggle.onclick = () => adjust(quantity(key) ? -quantity(key) : 1)
    dec.onclick = () => adjust(-1)
    inc.onclick = () => adjust(1)
    return { key, row, inc, dec, toggle }
  })
  function update() {
    const n = maximum('linen')
    if (quantity('linen') > n) {
      input('linen').value = String(n)
      note.textContent = copy.adjusted
    }
    // Keep saved values serializable when cancelling a smaller group.
    for (const entry of input('linen').options) entry.hidden = Number(entry.value) > n
    let amount = 0
    for (const { key, row, inc, dec, toggle } of choices) {
      const qty = quantity(key)
      amount += qty * extrasCents[key]
      row.classList.toggle('chosen', qty > 0)
      toggle.setAttribute('aria-pressed', String(qty > 0))
      if (
        (qty === 0 && document.activeElement === dec) ||
        (qty >= maximum(key) && document.activeElement === inc)
      )
        input(key).focus({ preventScroll: true })
      dec.disabled = qty === 0
      inc.disabled = qty >= maximum(key)
    }
    const price = euro(amount)
    if (sum.textContent !== price) sum.textContent = price
    if (summary) summary.textContent = amount ? price : copy.optional
    clear.hidden = amount === 0
    bundle.hidden = n < 2 || n !== count() || quantity('linen') > 0 || quantity('towels') > 0
    bundle.textContent =
      copy.bundle.replace('{n}', String(n)) + ' · +' + euro(n * (extrasCents.linen + extrasCents.towels))
  }
  bundle.onclick = () => {
    input('linen').value = input('towels').value = String(maximum('linen'))
    input('linen').dispatchEvent(new Event('change', { bubbles: true }))
    clear.focus({ preventScroll: true })
  }
  clear.onclick = () => {
    for (const key of extraKeys) input(key).value = '0'
    input('linen').dispatchEvent(new Event('change', { bubbles: true }))
    if (!bundle.hidden) bundle.focus({ preventScroll: true })
    else input('linen').focus()
  }
  parent.addEventListener('change', () => {
    note.textContent = ''
    update()
  })
  return {
    refresh(trip?: Trip) {
      note.textContent = ''
      if (trip) for (const key of extraKeys) input(key).value = String(trip[key])
      update()
    },
    values(trip: Trip) {
      const next = { ...trip }
      for (const key of extraKeys) next[key] = quantity(key)
      return next
    },
  }
}

export function installPartyExtras() {
  const party = get<HTMLDialogElement>('#party')
  const details = get<HTMLDetailsElement>('[data-party-extras]', party)
  const editor = createEditor(party, () =>
    ['adults', 'teens', 'children'].reduce(
      (n, k) => n + Number(get<HTMLSelectElement>('[name=' + k + ']', party).value),
      0,
    ),
  )
  const group = get<HTMLButtonElement>('#group')
  group.addEventListener('click', () => editor.refresh())
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('[data-open-extras]')) return
    if (!party.open) group.click()
    details.open = true
  })
  party.addEventListener('close', () => {
    details.open = false
  })
  details.addEventListener('toggle', () => {
    if (!party.open) return
    get('.party-options', party).scrollTop = 0
    if (details.open) get('summary', details).focus({ preventScroll: true })
  })
}

let checkoutEditor: ReturnType<typeof createEditor> | undefined
let checkoutGuests = 0

export function editExtras(trip: Trip, onUpdated: (next: Trip) => void) {
  const dialog = get<HTMLDialogElement>('#extras-dialog')
  if (dialog.open) return
  checkoutGuests = guests(trip)
  const editor = (checkoutEditor ??= createEditor(dialog, () => checkoutGuests))
  editor.refresh(trip)
  const apply = get<HTMLButtonElement>('[data-extras-apply]', dialog)
  const dirty = () => {
    const next = editor.values(trip)
    return extraKeys.some((key) => next[key] !== trip[key])
  }
  const refresh = () => {
    apply.disabled = !dirty()
  }
  dialog.onchange = refresh
  refresh()
  get('[data-extras-close]', dialog).onclick = () => dialog.close()
  apply.onclick = () => {
    if (!dirty()) return
    const next = editor.values(trip)
    dialog.close()
    onUpdated(next)
  }
  dialog.showModal()
  get('.extras-body', dialog).scrollTop = 0
}

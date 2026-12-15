import { button, lang, read, save, sameTrip } from './browser'
import { editExtras } from './extras'
import { extrasCopy } from './extras-copy'
import type { Quote, Trip } from './contract'

// Publish only the itinerary during a recheck. Old prices and booking tokens cannot be
// reused after a reload or a network failure. Guest contact fields never enter storage.
export function checkoutExtras(q: Quote, refresh: (trip: Trip) => void, invalid: () => void) {
  const control = button(
    extrasCopy(lang).edit,
    () => {
      editExtras(q.trip, (trip) => {
        if (!control.isConnected || control.disabled) return
        const selection = read<Quote>('selection')
        if (
          selection?.slug !== q.slug ||
          !sameTrip(selection.trip, q.trip) ||
          !sameTrip(q.trip, read('trip'))
        )
          return invalid()
        if (
          !save('offer', null) ||
          !save('direct-offer', null) ||
          !save('trip', trip) ||
          !save('selection', { slug: q.slug, trip, source: q.source })
        )
          return invalid()
        control.disabled = true
        document.dispatchEvent(new Event('trip-updated'))
        refresh(trip)
      })
    },
    'checkout-extras',
  )
  control.setAttribute('aria-haspopup', 'dialog')
  control.setAttribute('aria-controls', 'extras-dialog')
  return control
}

export function storeQuote(q: Quote, direct = false) {
  const selected = read<Quote>('selection')
  if (
    !selected ||
    q.slug !== selected.slug ||
    !sameTrip(q.trip, selected.trip) ||
    !sameTrip(q.trip, read('trip'))
  )
    return false
  const { slug, trip, price, source } = q
  return save('selection', { slug, trip, price, source }) && save(direct ? 'direct-offer' : 'offer', q)
}

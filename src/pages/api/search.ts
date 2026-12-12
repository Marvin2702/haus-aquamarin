import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { search } from '../../server/inventory'
import { parseTrip } from '../../server/pricing'
import { withSimulation } from '../../server/simulation'

export const POST: APIRoute = ({ request }) =>
  endpoint(request, ['trip'], async (config, body) => {
    const trip = parseTrip(body.trip, config.now())
    return config.source === 'fixture'
      ? withSimulation(config, (service) => service.search(trip))
      : search(trip, config)
  })

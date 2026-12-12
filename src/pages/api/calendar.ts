import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { calendar } from '../../server/inventory'
import { isSlug, Problem } from '../../server/pricing'
import { withSimulation } from '../../server/simulation'

export const GET: APIRoute = ({ request }) =>
  endpoint(request, [], async (config, _, params) => {
    const month = params.get('month')
    const apartment = params.get('apartment')
    if (params.size !== 2 || !month || !isSlug(apartment)) throw new Problem(400, 'invalid_calendar')
    return config.source === 'fixture'
      ? withSimulation(config, (service) => service.calendar(month, apartment))
      : calendar(month, config, true, apartment)
  })

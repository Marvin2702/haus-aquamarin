import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { calendar } from '../../server/inventory'
import { Problem } from '../../server/pricing'
import { withSimulation } from '../../server/simulation'

export const GET: APIRoute = ({ request }) =>
  endpoint(request, [], async (config, _, params) => {
    const month = params.get('month')
    if (params.size !== 2 || !month || params.get('apartment') !== 'saphir')
      throw new Problem(400, 'invalid_calendar')
    return config.source === 'fixture'
      ? withSimulation(config, (service) => service.calendar(month))
      : calendar(month, config)
  })

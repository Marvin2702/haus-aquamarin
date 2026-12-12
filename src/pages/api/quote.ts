import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { withSimulation } from '../../server/simulation'

export const POST: APIRoute = ({ request }) =>
  endpoint(
    request,
    ['trip', 'slug'],
    (config, body) => withSimulation(config, (service) => service.offer(body.trip, body.slug)),
    true,
  )

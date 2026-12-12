import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { withSimulation } from '../../server/simulation'

export const POST: APIRoute = ({ request }) =>
  endpoint(
    request,
    ['token', 'accepted'],
    (config, body) => withSimulation(config, (service) => service.book(body.token, body.accepted)),
    true,
  )

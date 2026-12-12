import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { Metrics } from '../../server/metrics'
import { Problem } from '../../server/pricing'
import { Limit } from '../../server/rate'

const rate = new Limit(240, 60000)

export const POST: APIRoute = ({ request, clientAddress }) =>
  endpoint(request, ['session', 'action'], async (config, body) => {
    if (!request.headers.get('origin')) throw new Problem(403, 'origin_required')
    rate.take(clientAddress)
    const metrics = new Metrics(config.preview)
    try {
      return metrics.event(body.session, body.action)
    } finally {
      metrics.close()
    }
  })

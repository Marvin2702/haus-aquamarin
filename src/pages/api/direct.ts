import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { Problem, record } from '../../server/pricing'
import { liveService } from '../../server/direct'
import { Limit } from '../../server/rate'
const client = new Limit(36, 900000)
const global = new Limit(120, 60000)
export const POST: APIRoute = ({ request, clientAddress }) =>
  endpoint(
    request,
    ['action', 'data'],
    async (inv, body) => {
      if (
        inv.preview ||
        import.meta.env?.PUBLIC_DIRECT_BOOKING !== 'true' ||
        import.meta.env?.PUBLIC_STAGING !== 'false' ||
        !request.headers.get('origin') ||
        !record(body.data)
      )
        throw new Problem(403, 'direct_disabled')
      client.take(clientAddress)
      global.take('direct')
      const { action, data } = body
      const service = liveService(inv, action !== 'status')
      try {
        if (action === 'offer' && Object.keys(data).length === 2)
          return await service.offer(data.trip, data.slug)
        if (action === 'status' && Object.keys(data).length === 1) return await service.refresh(data.token)
        if (
          action === 'submit' &&
          Object.keys(data).every((k) => ['token', 'accepted', 'guest', 'version', 'session'].includes(k))
        )
          return await service.submit(data)
        throw new Problem(400, 'invalid_request')
      } finally {
        service.close()
      }
    },
    false,
    8192,
  )

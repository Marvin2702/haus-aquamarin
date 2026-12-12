import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { contact } from '../../server/contact'
import { Problem } from '../../server/pricing'
import { Limit } from '../../server/rate'

const previewLimit = new Limit(30, 900000)
const visitorLimit = new Limit(5, 900000)
const globalLimit = new Limit(60, 3600000)

export const POST: APIRoute = ({ request, clientAddress }) =>
  endpoint(
    request,
    ['name', 'email', 'phone', 'message', 'website'],
    async (config, body) => {
      const origin = request.headers.get('origin')
      if (!origin) throw new Problem(403, 'origin_required')
      if (config.preview) previewLimit.take(clientAddress)
      else {
        // A stale staging build must never forward a form, even with live runtime settings.
        if (import.meta.env?.PUBLIC_STAGING !== 'false') throw new Problem(503, 'contact_unavailable')
        visitorLimit.take(clientAddress)
        globalLimit.take('contact')
      }
      return contact(body, config.preview, origin)
    },
    false,
    24576,
  )

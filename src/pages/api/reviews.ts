import type { APIRoute } from 'astro'
import { endpoint } from '../../server/http'
import { reviews } from '../../server/reviews'
import { Problem } from '../../server/pricing'
import { Limit } from '../../server/rate'
const global = new Limit(30, 3600000),
  client = new Limit(4, 600000)
export const POST: APIRoute = ({ request, clientAddress }) =>
  endpoint(request, ['language'], async (_, body) => {
    if (!request.headers.get('origin') || import.meta.env?.PUBLIC_GOOGLE_REVIEWS !== 'true')
      throw new Problem(403, 'disabled')
    global.take('reviews')
    client.take(clientAddress)
    return reviews(body.language)
  })

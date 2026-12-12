import { inventoryConfig, type Inventory } from './inventory'
import { Problem, record } from './pricing'

function reply(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  })
}

async function bodyOf(request: Request, keys: string[], limit: number) {
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json')
    throw new Problem(415, 'json_required')
  if (Number(request.headers.get('content-length')) > limit) throw new Problem(413, 'body_too_large')
  const stream = request.body?.getReader()
  if (!stream) throw new Problem(400, 'invalid_body')
  let size = 0,
    text = ''
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await stream.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      void stream.cancel()
      throw new Problem(413, 'body_too_large')
    }
    text += decoder.decode(value, { stream: true })
  }
  let data: unknown
  try {
    data = JSON.parse(text + decoder.decode())
  } catch {
    throw new Problem(400, 'invalid_body')
  }
  if (!record(data) || Object.keys(data).length !== keys.length || keys.some((k) => !Object.hasOwn(data, k)))
    throw new Problem(400, 'invalid_body')
  return data
}

type Handler = (config: Inventory, data: Record<string, unknown>, params: URLSearchParams) => Promise<unknown>

export async function endpoint(
  request: Request,
  keys: string[],
  run: Handler,
  simulation = false,
  limit = 4096,
) {
  try {
    const url = new URL(request.url)
    const preview = process.env.PUBLIC_STAGING !== 'false' && import.meta.env?.PUBLIC_STAGING !== 'false'
    const origin = request.headers.get('origin')
    const trusted = process.env.BOOKING_ORIGIN
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (
      (trusted ? url.origin !== trusted : !loopback) ||
      (origin && origin !== url.origin) ||
      (simulation && !preview) ||
      request.headers.get('sec-fetch-site') === 'cross-site'
    )
      throw new Problem(403, 'forbidden')
    if (keys.length && url.search) throw new Problem(400, 'invalid_request')
    const body = keys.length ? await bodyOf(request, keys, limit) : {}
    return reply(await run(inventoryConfig(process.env, preview), body, url.searchParams))
  } catch (error) {
    if (error instanceof Problem) return reply({ error: error.code }, error.status)
    return reply({ error: 'service_unavailable' }, 503)
  }
}

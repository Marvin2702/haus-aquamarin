import { langs } from '../lib/contract'
import { Problem, record } from './pricing'
const unavailable = () => new Problem(503, 'reviews_unavailable')
function address(url: unknown, photo = false) {
  if (typeof url !== 'string') return
  try {
    const v = new URL(url)
    if (v.username || v.password || v.port || v.protocol !== 'https:') return
    if (
      photo
        ? /^[a-z0-9-]+\.googleusercontent\.com$/.test(v.hostname)
        : ['maps.google.com', 'www.google.com', 'google.com', 'maps.app.goo.gl'].includes(v.hostname)
    )
      return v.href
  } catch {}
}
export async function reviews(language: unknown, env = process.env, send: typeof fetch = fetch) {
  const { GOOGLE_PLACE_ID: id, GOOGLE_PLACES_KEY: key } = env
  if (!langs.some((l) => l === language)) throw new Problem(400, 'language')
  if (
    !key ||
    !id ||
    !/^[a-zA-Z0-9_-]{10,250}$/.test(id) ||
    env.GOOGLE_REVIEWS_ENABLED !== 'true' ||
    env.PUBLIC_GOOGLE_REVIEWS !== 'true'
  )
    throw unavailable()
  const resp = await send('https://places.googleapis.com/v1/places/' + id + '?languageCode=' + language, {
    headers: {
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask':
        'id,displayName,formattedAddress,googleMapsUri,attributions,rating,userRatingCount,reviews',
    },
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
    cache: 'no-store',
  })
  if (!resp.ok) throw unavailable()
  const data: unknown = await resp.json()
  if (
    !record(data) ||
    data.id !== id ||
    !record(data.displayName) ||
    !/aquamarin/i.test(String(data.displayName.text)) ||
    !/gro(?:ß|ss)e tiefe 31\b/i.test(String(data.formattedAddress)) ||
    !String(data.formattedAddress).includes('25761') ||
    !Array.isArray(data.reviews) ||
    !address(data.googleMapsUri) ||
    !Number.isInteger(data.userRatingCount) ||
    typeof data.rating !== 'number'
  )
    throw unavailable()
  const list = data.reviews.slice(0, 5).map((r) => {
    if (
      !record(r) ||
      !record(r.authorAttribution) ||
      typeof r.authorAttribution.displayName !== 'string' ||
      !address(r.authorAttribution.uri) ||
      !address(r.authorAttribution.photoUri, true) ||
      !address(r.googleMapsUri) ||
      typeof r.rating !== 'number' ||
      typeof r.relativePublishTimeDescription !== 'string'
    )
      throw unavailable()
    const original = record(r.originalText) ? r.originalText : r.text
    return {
      name: r.authorAttribution.displayName,
      photo: address(r.authorAttribution.photoUri, true),
      author: address(r.authorAttribution.uri),
      text: record(original) && typeof original.text === 'string' ? original.text : '',
      language: record(original) ? original.languageCode : undefined,
      date: r.relativePublishTimeDescription,
      rating: r.rating,
      url: address(r.googleMapsUri),
      report: address(r.flagContentUri),
    }
  })
  const sources = Array.isArray(data.attributions)
    ? data.attributions.map((a) => {
        if (!record(a) || typeof a.provider !== 'string') throw unavailable()
        const uri = new URL(String(a.providerUri))
        if (uri.protocol !== 'https:' || uri.username || uri.password) throw unavailable()
        return { name: a.provider, url: uri.href }
      })
    : []
  return { rating: data.rating, count: data.userRatingCount, url: address(data.googleMapsUri), list, sources }
}

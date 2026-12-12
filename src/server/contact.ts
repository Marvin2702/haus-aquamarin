import { Problem, record } from './pricing'

const LOCAL_PART = /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*$/
const LABEL = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/

export function validateContact(data: Record<string, unknown>) {
  const invalid = new Problem(422, 'invalid_contact')
  const { name, email, phone, message, website } = data
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof phone !== 'string' ||
    typeof message !== 'string' ||
    website !== '' ||
    Object.keys(data).length !== 5
  )
    throw invalid
  if (
    [name, email, phone].some((v) => /[\x00-\x1f\x7f]/.test(v)) ||
    /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(message) ||
    [name, email, phone, message].some((v) => /[\ud800-\udfff]/u.test(v))
  )
    throw invalid
  const fields = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    message: message.trim(),
    website: '',
  }
  const [local, domain, extra] = fields.email.split('@')
  if (
    !fields.name ||
    fields.name.length > 100 ||
    !fields.message ||
    fields.message.length > 4000 ||
    fields.email.length > 254 ||
    !local ||
    local.length > 64 ||
    !LOCAL_PART.test(local) ||
    !domain?.includes('.') ||
    extra !== undefined ||
    !domain.split('.').every((v) => LABEL.test(v)) ||
    !/^[+0-9() ./-]{0,40}$/.test(fields.phone)
  )
    throw invalid
  return fields
}

export async function contact(
  data: Record<string, unknown>,
  preview: boolean,
  origin: string,
  env = process.env,
  send: typeof fetch = fetch,
) {
  const body = validateContact(data)
  if (preview) return { accepted: true, simulated: true }
  const unavailable = new Problem(503, 'contact_unavailable')
  if (
    env.PUBLIC_STAGING !== 'false' ||
    env.CONTACT_ENABLED !== 'true' ||
    env.BOOKING_ORIGIN !== origin ||
    !origin.startsWith('https://') ||
    env.CONTACT_URL !== 'https://api.nordsee-buesum-fewo.de/v1/contact'
  )
    throw unavailable
  try {
    const response = await send(env.CONTACT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(14000),
      redirect: 'error',
      cache: 'no-store',
    })
    if (response.status !== 200) throw unavailable
    const reply: unknown = await response.json()
    if (!record(reply) || reply.accepted !== true) throw unavailable
    return { accepted: true, simulated: false }
  } catch {
    throw unavailable
  } // No retries or diagnostic data from the mail system.
}

import { createHmac, randomBytes } from 'node:crypto'
import { Problem } from './pricing'

// One Node process behind a reverse proxy. No untrusted forwarded headers and no address logs.
export class Limit {
  private buckets = new Map<string, { expires: number; count: number }>()
  private salt = randomBytes(32)
  constructor(
    private max: number,
    private intervalMs: number,
  ) {}
  take(client: string, now = Date.now()) {
    for (const [k, v] of this.buckets) if (now >= v.expires) this.buckets.delete(k)
    const key = createHmac('sha256', this.salt)
      .update(client || 'unknown')
      .digest('hex')
    const entry = this.buckets.get(key)
    if ((!entry && this.buckets.size >= 2048) || (entry && entry.count >= this.max))
      throw new Problem(429, 'rate_limited')
    if (entry) entry.count++
    else this.buckets.set(key, { count: 1, expires: now + this.intervalMs })
  }
}

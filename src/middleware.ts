import { defineMiddleware } from 'astro:middleware'
import legacy from './data/redirects.json'
import { staging } from './lib/routes'

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname
  if (Object.hasOwn(legacy, path)) return ctx.redirect(legacy[path as keyof typeof legacy], 301)
  const response = await next()
  if (staging) response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  if (import.meta.env.PROD)
    response.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; base-uri 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:"+(import.meta.env.PUBLIC_GOOGLE_REVIEWS==='true'?' https://*.googleusercontent.com':'')+"; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'",
    )
  return response
})

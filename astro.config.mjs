import { defineConfig } from 'astro/config'
import node from '@astrojs/node'
export default defineConfig({
  site: 'https://www.nordsee-buesum-fewo.de',
  output: 'server',
  adapter: node({ mode: 'standalone', staticHeaders: true, bodySizeLimit: 32768 }),
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 4321 },
  security: {
    allowedDomains: [
      { hostname: '127.0.0.1' },
      { hostname: 'localhost' },
      { hostname: 'www.nordsee-buesum-fewo.de', protocol: 'https' },
    ],
  },
  vite: {
    server: {
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**', '**/.work/**', '**/*.sqlite*'],
      },
      watch: { ignored: ['**/.work/**', '**/.data/**', '**/test-results/**'] },
    },
  },
})

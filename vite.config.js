import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function localContactApi() {
  return {
    name: 'local-contact-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0]
        if (url !== '/api/contact' && url !== '/api/ready') {
          next()
          return
        }

        const modulePath = url === '/api/ready' ? '/api/ready.js' : '/api/contact.js'
        const { default: handler } = await server.ssrLoadModule(modulePath)
        await handler(req, res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localContactApi()],
  build: {
    sourcemap: false,
  },
})

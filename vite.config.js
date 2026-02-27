import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import contactHandler from './api/contact.js'

function localApiPlugin(mode) {
  const env = loadEnv(mode, process.cwd(), '')
  Object.assign(process.env, env)

  return {
    name: 'local-api-contact',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || req.url.split('?')[0] !== '/api/contact') {
          next()
          return
        }

        try {
          await contactHandler(req, res)
        } catch (error) {
          console.error('Local API error:', error)
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Internal Server Error' }))
          }
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localApiPlugin(mode)],
}))

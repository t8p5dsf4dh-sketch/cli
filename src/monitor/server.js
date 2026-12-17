import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectMetrics } from './metrics.js'

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../monitor-public')

export const startMonitorServer = ({ host = '127.0.0.1', port = 4780 } = {}) => {
  const server = http.createServer(async (request, response) => {
    if (request.url === '/api/metrics') {
      try {
        const metrics = await collectMetrics()
        response.writeHead(200, {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store'
        })
        response.end(JSON.stringify(metrics))
      } catch (error) {
        response.writeHead(500, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify({ error: error.message }))
      }
      return
    }

    const requestedPath = new URL(request.url, 'http://localhost').pathname === '/'
      ? '/index.html'
      : new URL(request.url, 'http://localhost').pathname
    const filePath = path.resolve(publicDir, `.${requestedPath}`)
    const relativePath = path.relative(publicDir, filePath)
    if (relativePath === '..' || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
      response.writeHead(403)
      response.end('Forbidden')
      return
    }

    try {
      const content = await fs.readFile(filePath)
      const type = filePath.endsWith('.html')
        ? 'text/html'
        : filePath.endsWith('.js')
          ? 'text/javascript'
          : filePath.endsWith('.css')
            ? 'text/css'
            : 'application/octet-stream'
      response.writeHead(200, { 'Content-Type': type })
      response.end(content)
    } catch {
      response.writeHead(404)
      response.end('Not found')
    }
  })

  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, host, () => {
      const address = server.address()
      resolve({ server, url: `http://${host}:${address.port}` })
    })
  })
}

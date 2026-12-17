import { request } from 'node:http'
import { startMonitorServer } from '../../src/monitor/server.js'

describe('device monitor server', () => {
  let server
  let url

  const get = path => new Promise((resolve, reject) => {
    const address = new URL(url)
    const client = request({
      hostname: address.hostname,
      port: address.port,
      path
    }, response => {
      let body = ''
      response.setEncoding('utf8')
      response.on('data', chunk => { body += chunk })
      response.on('end', () => resolve({
        status: response.statusCode,
        contentType: response.headers['content-type'],
        body
      }))
    })
    client.on('error', reject)
    client.end()
  })

  beforeEach(async () => {
    const monitor = await startMonitorServer({ port: 0 })
    server = monitor.server
    url = monitor.url
  })

  afterEach(async () => {
    await new Promise(resolve => server.close(resolve))
  })

  test('serves the dashboard', async () => {
    const response = await get('/')

    expect(response.status).toBe(200)
    expect(response.contentType).toBe('text/html')
    expect(response.body).toContain('Monitor del dispositivo')
  })

  test('returns device metrics as JSON', async () => {
    const response = await get('/api/metrics')
    const metrics = JSON.parse(response.body)

    expect(response.status).toBe(200)
    expect(metrics).toEqual(expect.objectContaining({
      hostname: expect.any(String),
      cpu: expect.objectContaining({ percent: expect.any(Number) }),
      memory: expect.objectContaining({ total: expect.any(Number) }),
      disk: expect.objectContaining({ total: expect.any(Number) }),
      network: expect.objectContaining({ interfaces: expect.any(Object) })
    }))
  })

  test('returns not found for unknown dashboard files', async () => {
    const response = await get('/not-a-file')

    expect(response.status).toBe(404)
  })
})

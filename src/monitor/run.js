import { startMonitorServer } from './server.js'
import { runTerminalMonitor } from './cli.js'

const webMode = process.argv.includes('--web')

if (webMode) {
  const monitor = await startMonitorServer()
  console.log(`Monitor web disponible en ${monitor.url}`)

  const shutdown = () => monitor.server.close()
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
} else {
  await runTerminalMonitor()
}

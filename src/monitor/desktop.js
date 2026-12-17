// electron is an intentional desktop-only development dependency.
// eslint-disable-next-line n/no-unpublished-import
import { app, BrowserWindow } from 'electron'
import { startMonitorServer } from './server.js'

let server

app.whenReady().then(async () => {
  const monitor = await startMonitorServer()
  server = monitor.server

  const window = new BrowserWindow({
    width: 1200,
    height: 760,
    title: 'Device Monitor',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  window.loadURL(monitor.url)
})

app.on('window-all-closed', () => {
  server?.close()
  app.quit()
})

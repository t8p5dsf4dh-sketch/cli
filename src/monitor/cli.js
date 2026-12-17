import { collectMetrics } from './metrics.js'

const formatBytes = bytes => {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

const formatSeconds = seconds => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

const clearAndPrint = async () => {
  const metrics = await collectMetrics()
  const output = [
    `Device Monitor - ${metrics.hostname}`,
    `${metrics.platform} | uptime ${formatSeconds(metrics.uptime)}`,
    '',
    `CPU: ${metrics.cpu.percent.toFixed(1)}%  cores: ${metrics.cpu.cores}  load: ${metrics.cpu.load.map(value => value.toFixed(2)).join(', ')}`,
    `RAM: ${formatBytes(metrics.memory.used)} / ${formatBytes(metrics.memory.total)} (${metrics.memory.percent.toFixed(1)}%)`,
    `Disk: ${formatBytes(metrics.disk.used)} / ${formatBytes(metrics.disk.total)} (${metrics.disk.percent.toFixed(1)}%)`,
    `Network: down ${formatBytes(metrics.network.receivedPerSecond)}/s  up ${formatBytes(metrics.network.transmittedPerSecond)}/s`
  ].join('\n')

  process.stdout.write('\u001B[2J\u001B[H' + output)
}

export const runTerminalMonitor = async () => {
  await clearAndPrint()
  setInterval(clearAndPrint, 1000)
}

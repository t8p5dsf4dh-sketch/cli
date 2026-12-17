import fs from 'node:fs/promises'
import os from 'node:os'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

let previousCpu = null
let previousNetwork = null

const readCpu = () => {
  return os.cpus().map(cpu => ({
    idle: cpu.times.idle,
    total: Object.values(cpu.times).reduce((sum, value) => sum + value, 0)
  }))
}

const cpuPercent = () => {
  const current = readCpu()
  if (!previousCpu) {
    previousCpu = current
    return 0
  }

  const idle = current.reduce((sum, cpu, index) => sum + cpu.idle - previousCpu[index].idle, 0)
  const total = current.reduce((sum, cpu, index) => sum + cpu.total - previousCpu[index].total, 0)
  previousCpu = current
  return total === 0 ? 0 : Number((((total - idle) / total) * 100).toFixed(1))
}

const readNetworkTotals = async () => {
  try {
    const content = await fs.readFile('/proc/net/dev', 'utf8')
    let received = 0
    let transmitted = 0

    for (const line of content.split('\n').slice(2)) {
      const match = line.trim().match(/^([^:]+):\s*(\d+)\s+\d+\s+\d+\s+\d+\s+\d+\s+\d+\s+\d+\s+\d+\s+(\d+)/)
      if (match && match[1] !== 'lo') {
        received += Number(match[2])
        transmitted += Number(match[3])
      }
    }
    return { received, transmitted }
  } catch {
    return { received: 0, transmitted: 0 }
  }
}

const diskUsage = async () => {
  try {
    const { stdout } = await execFileAsync('df', ['-B1', '/'])
    const line = stdout.trim().split('\n').at(-1)
    const fields = line.split(/\s+/)
    const total = Number(fields[1])
    const used = Number(fields[2])
    const available = Number(fields[3])
    return {
      total,
      used,
      available,
      percent: total === 0 ? 0 : Number(((used / total) * 100).toFixed(1))
    }
  } catch {
    return { total: 0, used: 0, available: 0, percent: 0 }
  }
}

export const collectMetrics = async () => {
  const currentNetwork = await readNetworkTotals()
  let receivedPerSecond = 0
  let transmittedPerSecond = 0

  if (previousNetwork) {
    receivedPerSecond = Math.max(0, currentNetwork.received - previousNetwork.received)
    transmittedPerSecond = Math.max(0, currentNetwork.transmitted - previousNetwork.transmitted)
  }
  previousNetwork = currentNetwork

  const totalMemory = os.totalmem()
  const freeMemory = os.freemem()
  const usedMemory = totalMemory - freeMemory

  return {
    timestamp: new Date().toISOString(),
    hostname: os.hostname(),
    platform: `${os.platform()} ${os.release()}`,
    uptime: os.uptime(),
    cpu: {
      percent: cpuPercent(),
      cores: os.cpus().length,
      load: os.loadavg()
    },
    memory: {
      total: totalMemory,
      free: freeMemory,
      used: usedMemory,
      percent: Number(((usedMemory / totalMemory) * 100).toFixed(1))
    },
    disk: await diskUsage(),
    network: {
      received: currentNetwork.received,
      transmitted: currentNetwork.transmitted,
      receivedPerSecond,
      transmittedPerSecond,
      interfaces: Object.fromEntries(
        Object.entries(os.networkInterfaces()).map(([name, addresses]) => [
          name,
          (addresses || []).map(address => ({
            address: address.address,
            family: address.family,
            internal: address.internal
          }))
        ])
      )
    },
    process: {
      memory: process.memoryUsage().rss,
      pid: process.pid
    }
  }
}

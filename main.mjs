import { windowsSamples } from './windows.mjs'
let samples
import { execFile } from 'node:child_process'
import { readFile, statfs } from 'node:fs/promises'
import os from 'node:os'
import { resolveLocale, t } from './i18n.mjs'

const DEFAULTS = Object.freeze({
  diskPath: '',
  refreshSeconds: 3,
  showNetwork: true,
  language: 'auto'
})

const DISK_INTERVAL_MS = 30000
const CMD_TIMEOUT_MS = 5000

const tone = (p) => (p >= 90 ? 'danger' : p >= 70 ? 'warning' : 'neutral')
const gb = (b) => `${(b / 1024 ** 3).toFixed(1)} GB`

function cpuTimes() {
  let idle = 0
  let total = 0
  for (const { times } of os.cpus()) {
    idle += times.idle
    total += times.user + times.nice + times.sys + times.idle + times.irq
  }
  return { idle, total }
}

// Compact throughput label (at most 4 characters): 880, 8.8K, 12M, 1.4G.
function rate(bytesPerSec) {
  if (bytesPerSec < 999.5) return `${Math.round(Math.max(bytesPerSec, 0))}`
  let value = bytesPerSec / 1024
  for (const unit of ['K', 'M', 'G']) {
    if (value < 9.95) return `${value.toFixed(1)}${unit}`
    if (value < 999.5 || unit === 'G') return `${Math.round(value)}${unit}`
    value /= 1024
  }
}

function defaultDiskPath() {
  if (process.platform === 'win32') {
    const drive = (process.env.SystemDrive || 'C:').trim()
    return drive.endsWith('\\') ? drive : `${drive}\\`
  }
  return '/'
}

function resolveDiskPath(configured) {
  const trimmed = typeof configured === 'string' ? configured.trim() : ''
  return trimmed || defaultDiskPath()
}

function normalizeConfig(raw) {
  const diskPath = typeof raw?.diskPath === 'string' ? raw.diskPath.trim() : DEFAULTS.diskPath
  const rawRefresh = Number(raw?.refreshSeconds)
  const refreshSeconds = Number.isFinite(rawRefresh)
    ? Math.min(30, Math.max(2, Math.round(rawRefresh)))
    : DEFAULTS.refreshSeconds
  const showNetwork = typeof raw?.showNetwork === 'boolean' ? raw.showNetwork : DEFAULTS.showNetwork
  const language = typeof raw?.language === 'string' && raw.language.trim() ? raw.language.trim() : DEFAULTS.language
  return { diskPath, refreshSeconds, showNetwork, language }
}

function execText(command, args) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { windowsHide: true, timeout: CMD_TIMEOUT_MS, encoding: 'utf8' }, (error, stdout) => {
      if (error) reject(error)
      else resolve(stdout)
    })
  })
}

async function readWindowsNetTotals() {
  const stdout = await execText('netstat', ['-e'])
  const line = stdout.split(/\r?\n/).find((l) => /^\s*Bytes\s+/i.test(l))
  if (!line) return null
  const [rx, tx] = line.trim().split(/\s+/).slice(1).map(Number)
  return Number.isFinite(rx) && Number.isFinite(tx) ? { rx, tx, at: Date.now() } : null
}

async function readLinuxNetTotals() {
  const content = await readFile('/proc/net/dev', 'utf8')
  let rx = 0
  let tx = 0
  let found = false
  for (const line of content.split(/\r?\n/).slice(2)) {
    const colon = line.indexOf(':')
    if (colon === -1) continue
    const iface = line.slice(0, colon).trim()
    if (!iface || iface === 'lo') continue
    const cols = line.slice(colon + 1).trim().split(/\s+/)
    const ifaceRx = Number(cols[0])
    const ifaceTx = Number(cols[8])
    if (Number.isFinite(ifaceRx) && Number.isFinite(ifaceTx)) {
      rx += ifaceRx
      tx += ifaceTx
      found = true
    }
  }
  return found ? { rx, tx, at: Date.now() } : null
}

async function readMacNetTotals() {
  const stdout = await execText('netstat', ['-ibn'])
  const lines = stdout.split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) return null

  const header = lines[0].trim().split(/\s+/)
  const iBytesIdx = header.indexOf('Ibytes')
  const oBytesIdx = header.indexOf('Obytes')
  if (iBytesIdx === -1 || oBytesIdx === -1) return null

  // Index from the end so rows with an empty Address column still align properly.
  const iFromEnd = header.length - iBytesIdx
  const oFromEnd = header.length - oBytesIdx

  const seen = new Set()
  let rx = 0
  let tx = 0
  for (const line of lines.slice(1)) {
    const cols = line.trim().split(/\s+/)
    if (cols.length < Math.max(iFromEnd, oFromEnd) + 2) continue
    const iface = cols[0]
    const network = cols[2]
    if (!iface || /^lo\d*$/.test(iface) || seen.has(iface)) continue
    if (!network || !network.startsWith('<Link#')) continue
    const ifaceRx = Number(cols[cols.length - iFromEnd])
    const ifaceTx = Number(cols[cols.length - oFromEnd])
    if (Number.isFinite(ifaceRx) && Number.isFinite(ifaceTx)) {
      seen.add(iface)
      rx += ifaceRx
      tx += ifaceTx
    }
  }
  return seen.size > 0 ? { rx, tx, at: Date.now() } : null
}

async function netTotals() {
  if (process.platform === 'win32') return readWindowsNetTotals()
  if (process.platform === 'linux') return readLinuxNetTotals()
  if (process.platform === 'darwin') return readMacNetTotals()
  return null
}

let timers = []
let disposables = []
let runId = 0

export default async function activate(orca) {
  deactivate()
  if (!orca.host.has('statusBar.update')) return

  const currentRun = ++runId
  const isAlive = () => currentRun === runId
  const shown = {}
  const loggedErrors = new Set()

  function logOnce(key, message) {
    if (loggedErrors.has(key)) return
    loggedErrors.add(key)
    orca.log(message)
  }

  async function readConfig() {
    if (!orca.settings?.get) return { ...DEFAULTS }
    try {
      const raw = await orca.settings.get()
      return normalizeConfig(raw)
    } catch {
      return { ...DEFAULTS }
    }
  }

  async function putMetric(id, percent, tooltip) {
    if (!isAlive()) return
    const commit = id === 'ram' ? samples?.read()?.percent : null
    if (commit != null) tooltip += '\n' + t(locale, 'commitTooltip', { percent: commit })
    const next = percent + '|' + tooltip
    if (shown[id] === next) return
    const text = id === 'ram' && commit != null ? percent + '% · VM ' + commit + '%' : percent + '%'
    await orca.host.call('statusBar.update', {
      id,
      text,
      tone: tone(Math.max(percent, commit ?? 0)),
      tooltip,
      visible: true
    })
    shown[id] = next
  }

  let config = await readConfig()
  if (!isAlive()) return
  let locale = resolveLocale(config.language)

  let previousCpu = cpuTimes()
  let previousNet = null
  let lastCpu = null
  let lastRam = null
  let lastDisk = null
  let lastNet = null
  let netInFlight = false
  let netUnsupportedLogged = false

  async function renderCpu() {
    if (!isAlive() || !lastCpu) return
    const key = lastCpu.cores === 1 ? 'cpuTooltipOne' : 'cpuTooltip'
    await putMetric('cpu', lastCpu.percent, t(locale, key, { percent: lastCpu.percent, cores: lastCpu.cores }))
  }

  async function renderRam() {
    if (!isAlive() || !lastRam) return
    await putMetric(
      'ram',
      lastRam.percent,
      t(locale, 'ramTooltip', { used: gb(lastRam.used), total: gb(lastRam.total) })
    )
  }

  async function renderDisk() {
    if (!isAlive() || !lastDisk) return
    await putMetric(
      'disco',
      lastDisk.percent,
      t(locale, 'diskTooltip', {
        disk: lastDisk.disk,
        used: gb(lastDisk.used),
        total: gb(lastDisk.total),
        free: gb(lastDisk.free)
      })
    )
  }

  async function renderNet() {
    if (!isAlive() || !config.showNetwork) return
    const text = lastNet ? `↓${rate(lastNet.down)} ↑${rate(lastNet.up)}` : t(locale, 'netLabel')
    const tooltip = lastNet
      ? t(locale, 'netTooltip', { down: rate(lastNet.down), up: rate(lastNet.up) })
      : t(locale, 'netTooltipInitial')
    const next = `${text}|${tooltip}`
    if (shown.red === next) return
    await orca.host.call('statusBar.update', { id: 'red', text, tooltip, visible: true }).then(() => { shown.red = next }).catch(() => {})
  }

  async function setNetworkVisible(visible) {
    if (!isAlive()) return
    if (!visible) {
      if (shown.red === '__hidden__') return
      await orca.host.call('statusBar.update', { id: 'red', visible: false }).then(() => { shown.red = '__hidden__' }).catch(() => {})
    } else {
      if (shown.red === '__hidden__') delete shown.red
      await renderNet()
    }
  }

  async function updateCpuAndRam() {
    if (!isAlive()) return
    try {
      const now = cpuTimes()
      const total = now.total - previousCpu.total
      const cpu = total > 0 ? Math.round(100 * (1 - (now.idle - previousCpu.idle) / total)) : 0
      previousCpu = now
      const cores = os.cpus().length
      lastCpu = { percent: cpu, cores }
      await renderCpu()

      const totalMem = os.totalmem()
      if (totalMem > 0) {
        const used = totalMem - os.freemem()
        const ram = Math.round((100 * used) / totalMem)
        lastRam = { percent: ram, used, total: totalMem }
        await renderRam()
      }
      loggedErrors.delete('cpu-ram')
    } catch (error) {
      logOnce('cpu-ram', `cpu/ram: ${error?.code ?? error?.message ?? error}`)
    }
  }

  async function updateNetwork() {
    if (!isAlive() || !config.showNetwork || netInFlight) return
    netInFlight = true
    try {
      const rates = samples?.read()?.network
      if (rates) {
        previousNet = null
        lastNet = rates
        await renderNet()
        return
      }
      const net = await netTotals()
      if (!isAlive() || !config.showNetwork) return
      if (!net) {
        if (!netUnsupportedLogged) {
          netUnsupportedLogged = true
          if (process.platform !== 'win32' && process.platform !== 'linux' && process.platform !== 'darwin') {
            orca.log(`network: unsupported platform "${process.platform}"`)
          }
        }
        return
      }
      loggedErrors.delete('network')
      if (previousNet) {
        const seconds = (net.at - previousNet.at) / 1000
        if (seconds > 0) {
          // A counter that decreased (adapter reset or wrap) counts as zero traffic.
          const down = Math.max(net.rx - previousNet.rx, 0) / seconds
          const up = Math.max(net.tx - previousNet.tx, 0) / seconds
          lastNet = { down, up }
          await renderNet()
        }
      }
      previousNet = net
    } catch (error) {
      logOnce('network', `network: ${error?.code ?? error?.message ?? error}`)
    } finally {
      netInFlight = false
    }
  }

  async function updateDisk() {
    if (!isAlive()) return
    const target = resolveDiskPath(config.diskPath)
    try {
      const fs = await statfs(target)
      const size = fs.blocks * fs.bsize
      if (size <= 0) return
      const used = size - fs.bfree * fs.bsize
      const free = fs.bavail * fs.bsize
      const percent = Math.round((100 * used) / size)
      lastDisk = { percent, disk: target, used, total: size, free }
      await renderDisk()
      loggedErrors.delete('disk')
    } catch (error) {
      logOnce('disk', `disk (${target}): ${error?.code ?? error?.message ?? error}`)
    }
  }

  function clearTimers() {
    for (const t of timers) clearInterval(t)
    timers = []
  }

  function startTimers() {
    clearTimers()
    samples?.stop()
    samples = windowsSamples(config.refreshSeconds, config.showNetwork)
    const intervalMs = config.refreshSeconds * 1000
    timers.push(setInterval(updateCpuAndRam, intervalMs))
    if (config.showNetwork) {
      timers.push(setInterval(updateNetwork, intervalMs))
    }
    timers.push(setInterval(updateDisk, Math.max(intervalMs, DISK_INTERVAL_MS)))
  }

  await setNetworkVisible(config.showNetwork)
  void updateCpuAndRam()
  void updateDisk()
  if (config.showNetwork) void updateNetwork()
  startTimers()

  if (orca.settings?.onDidChange) {
    const sub = orca.settings.onDidChange(async () => {
      if (!isAlive()) return
      const next = await readConfig()
      if (!isAlive()) return
      const nextLocale = resolveLocale(next.language)
      const languageChanged = nextLocale !== locale
      const diskChanged = resolveDiskPath(next.diskPath) !== resolveDiskPath(config.diskPath)
      const networkToggled = next.showNetwork !== config.showNetwork
      const intervalChanged = next.refreshSeconds !== config.refreshSeconds
      config = next
      locale = nextLocale

      if (networkToggled) {
        previousNet = null
        lastNet = null
        await setNetworkVisible(config.showNetwork)
        if (config.showNetwork) void updateNetwork()
      } else if (languageChanged && config.showNetwork) {
        void renderNet()
      }
      if (languageChanged) {
        void renderCpu()
        void renderRam()
        if (!diskChanged) void renderDisk()
      }
      if (diskChanged) {
        loggedErrors.delete('disk')
        void updateDisk()
      }
      if (intervalChanged || networkToggled) {
        startTimers()
      }
    })
    if (sub && typeof sub.dispose === 'function') disposables.push(sub)
  }
}

export function deactivate() {
  samples?.stop()
  samples = null
  runId += 1
  for (const t of timers) clearInterval(t)
  timers = []
  for (const d of disposables) {
    try {
      d.dispose()
    } catch {
      // Ignore disposal errors during shutdown.
    }
  }
  disposables = []
}

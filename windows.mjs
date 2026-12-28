import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { join } from 'node:path'

const counters = [
  ['\\Memoria\\% de bytes confirmados en uso', '\\Interfaz de red(*)\\Bytes recibidos/s', '\\Interfaz de red(*)\\Bytes enviados/s'],
  ['\\Memory\\% Committed Bytes In Use', '\\Network Interface(*)\\Bytes Received/sec', '\\Network Interface(*)\\Bytes Sent/sec']
]

export function parseSample(line) {
  const values = line.trim().split('","').slice(1).map(s => s.replace(/"$/, '').replace(',', '.').trim())
  if (!values.length || values.length % 2 !== 1 || values.some(s => !s || !Number.isFinite(Number(s)))) return null
  const [percent, ...rates] = values.map(Number)
  if (percent < 0 || percent > 100) return null
  const sum = a => a.reduce((x, y) => x + y, 0)
  return { percent: Math.round(percent), network: rates.length ? {
    down: sum(rates.slice(0, rates.length / 2)), up: sum(rates.slice(rates.length / 2))
  } : null }
}

// Use a bounded sample stream instead of starting one process per reading.
export function windowsSamples(seconds, network) {
  let child, retry, watchdog, latest, index = 0, stopped = false
  if (Intl.DateTimeFormat().resolvedOptions().locale.startsWith('en')) index = 1
  function start() {
    if (stopped) return
    const args = counters[index].slice(0, network ? 3 : 1)
    const exe = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'typeperf.exe')
    const proc = spawn(exe, [...args, '-si', String(seconds), '-sc', '120'],
      { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] })
    child = proc
    let received = false
    function arm() {
      clearTimeout(watchdog)
      watchdog = setTimeout(() => proc.kill(), (seconds * 3 + 10) * 1000)
    }
    arm()
    createInterface({ input: proc.stdout }).on('line', line => {
      if (stopped || proc !== child) return
      const value = parseSample(line)
      if (value) {
        latest = { ...value, at: Date.now() }
        received = true
        arm()
      }
    })
    proc.on('error', () => {}) // close also runs on spawn failure
    proc.once('close', () => {
      if (stopped || proc !== child) return
      clearTimeout(watchdog)
      if (!received) index = 1 - index
      retry = setTimeout(start, received ? 250 : 15000)
    })
  }
  if (process.platform === 'win32') start()
  return {
    read() {
      const age = Date.now() - latest?.at
      return age >= 0 && age < (seconds * 2 + 5) * 1000 ? latest : null
    },
    stop() {
      stopped = true
      clearTimeout(retry)
      clearTimeout(watchdog)
      child?.kill()
    }
  }
}

// Screenshots of the sample portfolios for the landing page. Needs Chrome and a running server:
//   npm run tangkap -- http://localhost:3000
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const base = process.argv[2] ?? 'http://localhost:3000'
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const out = new URL('../public/contoh/halaman/', import.meta.url)
mkdirSync(out, { recursive: true })

const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=9333', '--hide-scrollbars', '--force-prefers-reduced-motion',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'rupa-'))}`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
try {
  let tabs: { type: string, webSocketDebuggerUrl: string }[] = []
  for (let i = 0; i < 40 && !tabs.length; i++) {
    await sleep(250)
    tabs = await fetch('http://127.0.0.1:9333/json').then(r => r.json()).catch(() => [])
  }
  const ws = new WebSocket(tabs.find(t => t.type === 'page')!.webSocketDebuggerUrl)
  await new Promise(r => ws.addEventListener('open', r))
  let id = 0
  const cdp = (method: string, params = {}) => new Promise<any>((done, fail) => {
    const n = ++id
    const on = (e: MessageEvent) => {
      const m = JSON.parse(e.data)
      if (m.id !== n) return
      ws.removeEventListener('message', on)
      if (m.error) fail(new Error(m.error.message))
      else done(m.result)
    }
    ws.addEventListener('message', on)
    ws.send(JSON.stringify({ id: n, method, params }))
  })
  const run = (expression: string) => cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }).then(r => r.result.value)
  const shoot = async (file: string, width: number, height: number, scale: number) => {
    const { data } = await cdp('Page.captureScreenshot', { format: 'webp', quality: 82, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale } })
    writeFileSync(new URL(file, out), Buffer.from(data, 'base64'))
    console.log(file)
  }
  const open = async (path: string, width: number, height: number) => {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
    await cdp('Page.navigate', { url: base + path })
    await sleep(5000)
    await run('Promise.all([...document.images].map(i => { i.loading = "eager"; return i.decode().catch(() => {}) })).then(() => 1)')
  }
  for (const slug of ['contoh', 'contoh-fotografer', 'contoh-ilustrator']) {
    await open(`/p/${slug}`, 1280, 800)
    await shoot(`${slug}.webp`, 1280, await run('document.documentElement.scrollHeight'), 0.6)
  }
  await open('/p/contoh', 1280, 595)
  await shoot('layar.webp', 1280, 595, 1.25)
  ws.close()
}
finally { proc.kill() }

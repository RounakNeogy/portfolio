// Just enough of the Chrome DevTools protocol to drive a throwaway browser.
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
export const wait = ms => new Promise(r => setTimeout(r, ms))

export async function open(flags = [], app = CHROME) {
  const dir = await mkdtemp(join(tmpdir(), 'lane-'))
  const proc = spawn(app, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', ...flags, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const url = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = s.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]) }); proc.on('exit', () => no(new Error('browser closed: ' + s.slice(-400)))); setTimeout(() => no(new Error('browser did not start')), 20000) })
  const port = new URL(url).port; let page; for (let i = 0; i < 40 && !page; i++) { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); if (!page) await wait(250) }
  if (!page) { proc.kill('SIGKILL'); throw new Error('the browser opened no page') }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r)
  let id = 0; const wants = new Map(), logs = []
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wants.get(m.id); wants.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result) } else if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)); else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ' ' + m.params.args.map(a => a.value ?? a.description).join(' ')) }
  const send = (method, params = {}) => new Promise((ok, no) => { wants.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })) })
  await send('Runtime.enable'); await send('Page.enable')
  return {
    logs, send,
    size: (width, height, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }),
    go: url => send('Page.navigate', { url }),
    run: async js => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${js}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value },
    shot: async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'),
    close: async () => { ws.close(); proc.kill(); await Promise.race([new Promise(r => proc.exitCode === null ? proc.on('exit', r) : r()), wait(3000)]); proc.kill('SIGKILL'); await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {}) },
  }
}

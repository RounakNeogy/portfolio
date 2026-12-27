// Rides the built site in several browsers and conditions. Start "npm run preview -- --host 127.0.0.1" first, then "npm run check".
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open, wait } from './cdp.mjs'

const SITE = process.env.SITE || 'http://127.0.0.1:4173/', OUT = process.env.OUT || join(tmpdir(), 'lane-check'); await mkdir(OUT, { recursive: true })
const app = n => `/Applications/${n}.app/Contents/MacOS/${n}`
const MODE = `const c=document.documentElement?.classList;if(!c)return"loading";return c.contains('flat')?'plain':c.contains('pictures')?'pictures':c.contains('ready')?'3D':'loading'`
const RIDE = `const q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),seen=[];
for(let i=0;i<9;i++){scrollTo(0,i*q('#stage').offsetHeight*1.35);for(let k=0;k<50&&q('.card.on')?.dataset.stop!==document.querySelectorAll('.card')[i].dataset.stop;k++)await w(100);seen.push(q('.card.on')?.dataset.stop);const b=document.querySelectorAll('.card')[i].querySelector('.fs button');b&&b.click()}
scrollTo(0,6*q('#stage').offsetHeight*1.35);await w(1200);document.querySelectorAll('#shelf button')[0].click();await w(300);const box=q('#bname').textContent;q('#bshut').click();q('#work').click();const ledger=q('#ledger').open;q('#ledger').close();
return {stops:seen.filter(Boolean).length,commas:document.querySelectorAll('#stops .turned').length,box,ledger,wide:document.documentElement.scrollWidth-innerWidth}`

async function chromium(name, path, flags, want, { size = [1440, 860], mid } = {}) {
  if (!existsSync(path)) return [name, 'not installed']
  let b; try { b = await open(flags, path) } catch (e) { return [name, 'FAIL', e.message] }
  try {
    await b.size(...size, size[0] < 500); await b.go(SITE)
    let mode; for (let i = 0; i < 100 && (mode = await b.run(MODE)) === 'loading'; i++) await wait(200)
    if (mid) { await wait(800); await b.run(mid); await wait(3600); mode += ' > ' + await b.run(MODE) }
    const ride = await b.run(RIDE); await wait(900); await writeFile(join(OUT, name.replace(/\W+/g, '-') + '.png'), await b.shot())
    const bad = b.logs.filter(l => /^(error|EXCEPTION)/.test(l) && !/WebGL|Context Lost/i.test(l))
    return [name, mode === want && ride.stops === 9 && ride.commas === 7 && ride.box && ride.ledger && ride.wide <= 0 && !bad.length ? 'PASS' : 'FAIL', mode, JSON.stringify(ride), ...bad]
  } catch (e) { return [name, 'FAIL', e.message] } finally { await b.close() }
}
async function firefox(name, prefs, want) {
  const path = '/Applications/Firefox.app/Contents/MacOS/firefox'; if (!existsSync(path)) return [name, 'not installed']
  const dir = await mkdtemp(join(tmpdir(), 'lane-ff-')); await writeFile(join(dir, 'user.js'), Object.entries({ 'browser.shell.checkDefaultBrowser': false, 'datareporting.policy.dataSubmissionEnabled': false, 'app.update.enabled': false, ...prefs }).map(([k, v]) => `user_pref(${JSON.stringify(k)},${JSON.stringify(v)});`).join('\n'))
  const proc = spawn(path, ['--headless', '--no-remote', '--profile', dir, '--remote-debugging-port=0', '--width', '1440', '--height', '900'], { stdio: ['ignore', 'ignore', 'pipe'] })
  try {
    const url = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = s.match(/WebDriver BiDi listening on (ws:\S+)/); if (m) ok(m[1]) }); setTimeout(() => no(new Error('did not start: ' + s.slice(-200))), 25000) })
    const ws = new WebSocket(url + '/session'); await new Promise((r, n) => { ws.onopen = r; ws.onerror = () => n(new Error('no connection')) }); let id = 0; const wants = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (wants.has(m.id)) { m.type === 'error' ? wants.get(m.id)[1](new Error(m.message)) : wants.get(m.id)[0](m.result); wants.delete(m.id) } }
    const send = (method, params) => new Promise((a, b) => { wants.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })) })
    await send('session.new', { capabilities: {} }); const context = (await send('browsingContext.getTree', {})).contexts[0].context
    const run = async js => { const r = await send('script.evaluate', { expression: `(async()=>JSON.stringify(await (async()=>{${js}})()))()`, target: { context }, awaitPromise: true }); if (r.type === 'exception') throw new Error(r.exceptionDetails.text); return JSON.parse(r.result.value) }
    await send('browsingContext.navigate', { context, url: SITE, wait: 'complete' }); let mode; for (let i = 0; i < 100 && (mode = await run(MODE)) === 'loading'; i++) await wait(200)
    const ride = await run(RIDE); await wait(900); await writeFile(join(OUT, name.replace(/\W+/g, '-') + '.png'), Buffer.from((await send('browsingContext.captureScreenshot', { context })).data, 'base64'))
    return [name, mode === want && ride.stops === 9 && ride.commas === 7 && ride.box && ride.ledger && ride.wide <= 0 ? 'PASS' : 'FAIL', mode, JSON.stringify(ride)]
  } catch (e) { return [name, 'FAIL', e.message] } finally { proc.kill('SIGKILL') }
}
const LOSE = `window.x=document.querySelector('#gl').getContext('webgl2').getExtension('WEBGL_lose_context');x.loseContext()`, CH = app('Google Chrome')
const jobs = [
  () => chromium('Chrome', CH, [], '3D'),
  () => chromium('Chrome, graphics disabled', CH, ['--use-gl=disabled'], 'pictures'),
  () => chromium('Chrome phone, graphics disabled', CH, ['--use-gl=disabled'], 'pictures', { size: [375, 812] }),
  () => chromium('Chrome, graphics lost mid-ride', CH, [], '3D > pictures', { mid: LOSE }),
  () => chromium('Chrome, graphics lost then back', CH, [], '3D > 3D', { mid: LOSE + `;setTimeout(()=>x.restoreContext(),700)` }),
  () => chromium('Brave', app('Brave Browser'), [], '3D'),
  () => chromium('Opera', app('Opera'), [], '3D'),
  () => firefox('Firefox', {}, '3D'),
  () => firefox('Firefox, graphics disabled', { 'webgl.disabled': true }, 'pictures'),
]
const only = process.argv.slice(2).join(' ').toLowerCase() // e.g. npm run check firefox
let failed = 0; const next = async () => { for (let j; (j = jobs.shift());) { if (only && !String(j).toLowerCase().includes(only)) continue; const r = await j(); if (r[1] === 'FAIL') failed++; console.log(r.join(' | ')) } }
await Promise.all([next(), next(), next()]); console.log('Pictures in ' + OUT); process.exit(failed ? 1 : 0)

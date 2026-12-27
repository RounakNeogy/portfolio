import * as THREE from 'three'
import '@fontsource/shrikhand/latin-400.css'
import '@fontsource/galada/bengali-400.css'
import '@fontsource/baloo-da-2/latin-500.css'
import '@fontsource/baloo-da-2/latin-700.css'
import '@fontsource/baloo-da-2/bengali-700.css'
import './style.css'
import { STOPS, BOXES, RESUMES, GH } from './story.js'
import { Kit, paintLabel } from './kit.js'
import { X, HOURS, VIEWS, PLAN, W, buildLane } from './scene.js'
import { makeSound } from './sound.js'

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, N = STOPS.length
const MAP = 2, CLOCK = 3, EXAM = 4, STATION = 5, FIRES = 6, PROMISE = 7, END = 8 // stop numbers
const cards = $$('.card'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t
let turned = STOPS.map(() => false), here = -1, down = false, open = -1, awake = false, vw = 0, vh = 0, seg = 0, u = 0, ready = false, live = false // ready: the ride works. live: it is running in 3D

/* ---------- page furniture ---------- */
const mark = '<svg viewBox="0 0 15 24" aria-hidden="true"><path d="M14 8q1 9-9 14q4-6 3-10z" fill="currentColor"/><circle cx="7.500" cy="8" r="7" fill="currentColor"/></svg>'
$('#stops').innerHTML = STOPS.map(s => `<a href="#${s.id}" aria-label="${s.name}">${mark}<span>${s.name}</span></a>`).join('')
$$('.fs').forEach(el => { const i = cards.indexOf(el.closest('.card')); el.innerHTML = `<p>“${STOPS[i].stop}”</p><button type="button" class="btn">Give him a tail</button>`; el.querySelector('button').onclick = () => turn(i) })

/* ---------- sound: off until someone asks for it ---------- */
let snd = null
const play = (n, a) => snd && snd.play(n, a)
function setSound(v) {
  if (v && !snd) { try { snd = makeSound() } catch { return } }
  if (snd) snd.set(v); $('#sound').setAttribute('aria-pressed', v); $('#sound').setAttribute('aria-label', v ? 'Turn sound off' : 'Turn sound on')
  try { localStorage.setItem('lane-sound', v ? 'on' : 'off') } catch {}
}
$('#sound').onclick = () => { const v = !(snd && snd.on); setSound(v); if (v) setTimeout(() => play('ding'), 120) }
$('#ride').onclick = () => { setSound(true); setTimeout(() => play('tram'), 120); go(1) }
$('#quiet').onclick = () => { setSound(false); go(1) }
// a returning visitor who liked the sound gets it back on their first click; browsers allow no sooner
addEventListener('pointerdown', e => { let was; try { was = localStorage.getItem('lane-sound') } catch {} if (was === 'on' && !snd && !e.target.closest('#sound,#ride,#quiet')) setSound(true) }, { once: true })
document.addEventListener('visibilitychange', () => { if (snd && snd.on) document.hidden ? snd.ctx.suspend() : snd.ctx.resume() })

let hush
// never leave anyone stranded between two stops
addEventListener('scroll', () => { clearTimeout(rest); rest = setTimeout(() => { if (ready && !$('.card.on')) go(Math.round(scrollY / seg)) }, 700) }, { passive: true })
function say(t) { play('chirp'); $('#says span').textContent = t; $('#says').style.opacity = 1; clearTimeout(hush); hush = setTimeout(() => $('#says').style.opacity = 0, vw / vh <= 1.2 ? 4500 : 7000) }
function sentence() {
  const all = here === N - 1, bits = STOPS.slice(1, Math.max(1, here) + 1)
  $('#sentence').hidden = here < 1; $('#sentence').classList.toggle('all', all)
  $('#sentence').innerHTML = (here > 2 && !all ? '<span class="old">…</span> ' : '') + bits.map((s, k) => { const i = k + 1; if (!all && i < here - 1) return ''; const end = i === N - 1 ? '' : turned[i] ? '<b>,</b>' : '<b>.</b>'; return `<span class="${i < here ? 'old' : ''}">${s.clause}${end}</span>` }).join(' ')
}
function turn(i) {
  if (turned[i]) return
  turned[i] = true; const el = cards[i].querySelector('.fs'); el.classList.add('done'); el.innerHTML = '<p>“Oh. I can wag it.”</p>'
  $$('#stops a')[i].classList.add('turned'); sentence()
  if (!live) { if (ready) { picture(i); burst2d() } } else { W.stops[i].on = true; burst(X(i) + W.stops[i].position.x, W.stops[i].position.y + 1.2, W.stops[i].position.z); if (i === EXAM) W.me.study.children.forEach(m => { m.material.map = m.material.emissiveMap = W.tex['study-proud'] }) }
  const n = turned.filter(Boolean).length; play(n === 7 ? 'finale' : 'comma')
  say(n === 7 ? 'All seven! Now nothing can end him.' : ['A comma! We carry on.', 'Look at that tail.', 'He never saw it coming.', 'Another one bites the dot.', 'Keep going, keep going.', 'One more. I can taste it.'][n - 1])
}

/* ---------- where are we ---------- */
function arrive(i) {
  here = i; sentence(); $$('#stops a').forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
  say((!live && STOPS[i].suri2d) || STOPS[i].suri); if (i !== FIRES) shut(false); if (i === STATION) play('station')
}
function go(i) { if (root.classList.contains('flat')) return cards[i].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); scrollTo({ top: i * seg, behavior: calm ? 'auto' : 'smooth' }) }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const i = STOPS.findIndex(s => '#' + s.id === a.getAttribute('href')); if (i >= 0 && ready) { e.preventDefault(); surface(); go(i) } }))
addEventListener('hashchange', () => { const i = STOPS.findIndex(s => '#' + s.id === location.hash); if (i >= 0 && ready) { surface(); go(i) } })
addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy(0, e.deltaX) } }, { passive: false })
let px = 0
$('#stage').addEventListener('touchstart', e => { px = e.touches[0].clientX }, { passive: true })
$('#stage').addEventListener('touchmove', e => { const x = e.touches[0].clientX; scrollBy(0, (px - x) * 1.6); px = x }, { passive: true })
addEventListener('keydown', e => {
  if ($('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === 'ArrowRight' && here < N - 1) go(here + 1); if (e.key === 'ArrowLeft' && here > 0) go(here - 1); if (e.key === 'Escape') { surface(); shut(true) }
})

/* ---------- the Map Room: a real shortest-path search over the little office ---------- */
let route = null, lastDesk = -1
function findPath(goal) {
  const start = [8, 5], key = (q, c) => q * 13 + c, came = new Map([[key(...start), null]]), line = [start]
  while (line.length) {
    const [q, c] = line.shift(); if (q === goal[0] && c === goal[1]) break
    for (const [a, b] of [[q - 1, c], [q, c + 1], [q, c - 1], [q + 1, c]]) if (PLAN[a]?.[b] && PLAN[a][b] !== '#' && !came.has(key(a, b))) { came.set(key(a, b), [q, c]); line.push([a, b]) }
  }
  const path = []; for (let at = goal; at; at = came.get(key(...at))) path.unshift(at); return path
}
function guide() {
  const desks = PLAN.flatMap((r, q) => [...r].flatMap((ch, c) => ch === 'D' ? [[q, c]] : [])); let i; do i = Math.floor(Math.random() * desks.length); while (i === lastDesk); lastDesk = i
  const path = findPath(desks[i]); route = { path, at: 0, shown: 0 }
  if (live) {
    W.tiles.forEach(t => t.visible = false)
    const [x, z] = W.model.at(desks[i][1], desks[i][0]); W.flag.position.set(x, .1, z); W.flag.visible = true
  }
  say(`${path.length - 1} steps. That is the shortest way.`)
}
$('#route').onclick = guide

/* ---------- the Sixty-Second Shop ---------- */
let run, spin = .1
function query(broken) {
  clearInterval(run); const secs = broken ? 60 : 1, lasts = broken ? 6000 : 800, t0 = performance.now(), look = n => live && W.me.fix.children.forEach(m => { m.material.map = m.material.emissiveMap = W.tex['fix-' + n] })
  look(broken ? 'tired' : 'idle'); spin = broken ? 10 : 2; if (broken) say('We sped this up. You are welcome.')
  run = setInterval(() => { const p = clamp((performance.now() - t0) / lasts); $('#secs').textContent = Math.round(p * secs) + ' s'; $('#crawl').style.width = p * 100 + '%'; if (p === 1) { clearInterval(run); spin = .1; if (!broken) { look('proud'); play('ding'); say('One second. Same answer.') } } }, 50)
}
$('#slow').onclick = () => query(true); $('#fast').onclick = () => query(false)

/* ---------- Small Fires: matchboxes and the manhole ---------- */
function panel(id) { for (const p of ['stall', 'box', 'below']) $('#' + p).hidden = p !== id; $('#fires').scrollTop = 0 }
let struck = false
function light(i) {
  open = (i + BOXES.length) % BOXES.length; const b = BOXES[open]; panel('box')
  $('#bname').textContent = b.name; $('#bwhat').textContent = b.what; $('#bfacts').innerHTML = b.facts.map(f => `<li>${f}</li>`).join(''); $('#btools').textContent = b.tools + '.'; $('#bcode').href = GH + b.repo; play('slide'); struck = false
  $('#says').style.opacity = 0; $('#label').replaceChildren(copy(b.canvas)); $('#bname').focus({ preventScroll: true })
}
function copy(c) { const d = document.createElement('canvas'); if (c) { d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0) } return d }
function shut(back) { if (open < 0) return; if (struck) play('puff'); const i = open; open = -1; panel('stall'); if (back) $$('#shelf button')[i].focus({ preventScroll: true }) }
$('#bnext').onclick = () => light(open + 1); $('#bshut').onclick = () => shut(true)
function descend() { shut(false); play('lid'); down = true; panel('below'); $('#stage').classList.add('down'); $('#below h2').focus({ preventScroll: true }) }
function surface() { if (!down) return; down = false; panel('stall'); $('#stage').classList.remove('down') }
$('#up').onclick = surface

/* ---------- the Promise Office ---------- */
$('#robots').onclick = () => { awake = !awake; play(awake ? 'beep' : 'sleep'); $('#robots').textContent = awake ? 'Let them rest' : 'Wake the robots'; $('#robots').setAttribute('aria-pressed', awake); $('#robotbar').classList.toggle('quick', awake); say(awake ? 'They did not even ask permission!' : 'Shh. They are charging.') }

/* ---------- the work ledger and the resumes ---------- */
function entry(k) { $$('.entry').forEach(e => e.hidden = e.id !== 'e-' + k); $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.entry === k)); $('#ledger').scrollTop = 0 }
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { play('paper'); entry(b.dataset.entry) } }
$$('[data-ledger]').forEach(b => b.onclick = () => { play('paper'); entry(b.dataset.ledger); $('#ledger').showModal(); $('#ledger').scrollTop = 0 })
$('#tickets').innerHTML = RESUMES.map(r => `<button type="button" data-k="${r.key}">${r.name}</button>`).join('')
function resume(k) { const r = RESUMES.find(r => r.key === k); $$('#tickets button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('#page').src = `/resumes/${k}.webp`; $('#page').alt = `Rounak Neogy's ${r.name.toLowerCase()} resume`; $('#pdf').href = '/resumes/' + r.pdf; $('#pdf').download = r.pdf }
$('#tickets').onclick = e => { const b = e.target.closest('button'); if (b) { play('paper'); resume(b.dataset.k) } }
$$('[data-resume]').forEach(b => b.onclick = () => { $('#ledger').close(); play('paper'); resume('ml'); $('#sheet').showModal(); $('#sheet').scrollTop = 0 })
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close() }))

/* ---------- the illustrated ride: animated 2D Canvas + parallax fallback for browsers without WebGL ---------- */
const params = new URLSearchParams(location.search)
let ctx2d = null, bits2d = [], bird2d = { x: .14, y: .74, tx: .14, ty: .74, flap: 0 }
const KITES2D = [{ x: .12, y: .18, c: '#c8322b', s: 1 }, { x: .36, y: .14, c: '#f6b91a', s: .85 }, { x: .56, y: .22, c: '#fff6df', s: .9 }]
const CLOUDS2D = [{ x: .08, y: .11, s: 1.05, v: .007 }, { x: .42, y: .16, s: .85, v: .005 }, { x: .76, y: .1, s: 1.15, v: .006 }]
function burst2d() {
  const cols = ['#c8322b', '#f6b91a', '#fff6df', '#2f8f96', '#5b3d86'], ox = vw * (vw / vh <= 1.2 ? .5 : .32), oy = vh * .45
  for (let i = 0; i < 65; i++) {
    const a = Math.random() * Math.PI * 2, sp = 140 + Math.random() * 340
    bits2d.push({ x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 240, r: Math.random() * 6, vr: (Math.random() - .5) * 10, w: 7 + Math.random() * 6, h: 4 + Math.random() * 4, c: cols[i % cols.length], life: 2.4 + Math.random() * .8 })
  }
}
function size2d() {
  const cv = $('#fx2d'); if (!cv || !root.classList.contains('pictures')) return
  const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.max(1, Math.round(vw * dpr)); cv.height = Math.max(1, Math.round(vh * dpr))
  ctx2d = cv.getContext('2d'); if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
}
function draw2d(t, dt, near) {
  if (!ctx2d) return
  const g = ctx2d, tall = vw / vh <= 1.2, areaW = tall ? vw : vw - Math.min(452, vw * .36) - 48, areaH = tall ? vh * .55 : vh
  g.clearRect(0, 0, vw, vh)
  /* drifting paper clouds */
  g.save(); g.globalAlpha = .42; g.fillStyle = '#fffaf0'
  for (const c of CLOUDS2D) {
    if (!calm) c.x = (c.x + c.v * dt) % 1.2
    const cx = (c.x - .1) * vw - u * 36 * c.s, cy = c.y * areaH + Math.sin(t * .4 + c.s) * 4, r = 18 * c.s
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.arc(cx + r * .9, cy - r * .25, r * 1.15, 0, Math.PI * 2); g.arc(cx + r * 1.9, cy, r * .9, 0, Math.PI * 2); g.fill()
  }
  g.restore()
  /* swaying Kolkata kites */
  for (let i = 0; i < KITES2D.length; i++) {
    const k = KITES2D[i], kx = ((k.x * areaW - u * 55 + areaW * 2) % Math.max(260, areaW)) + Math.sin(t * .7 + i * 2) * 14, ky = k.y * areaH + Math.sin(t * 1.1 + i) * 9
    g.save(); g.translate(kx, ky); g.rotate(Math.sin(t * .9 + i) * .22); const sz = 11 * k.s
    g.strokeStyle = 'rgba(29,43,85,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, sz); g.quadraticCurveTo(Math.sin(t * 2 + i) * 10, sz + 22, -6, sz + 42); g.stroke()
    g.fillStyle = k.c; g.beginPath(); g.moveTo(0, -sz); g.lineTo(sz * .85, 0); g.lineTo(0, sz); g.lineTo(-sz * .85, 0); g.closePath(); g.fill()
    g.restore()
  }
  /* Map Room 2D shortest-path board when active */
  if (route && near === MAP) {
    route.at = Math.min(route.path.length - 1, route.at + dt * (calm ? 99 : 9))
    const n = Math.floor(route.at); while (route.shown <= n) { play(route.shown === route.path.length - 1 ? 'found' : 'step', route.shown); route.shown++ }
    const cell = Math.min(24, (areaW - 64) / 14, (areaH - 150) / 10), bw = cell * 13 + 20, bh = cell * 9 + 20
    const bx = Math.max(16, (areaW - bw) / 2), by = Math.max(76, (areaH - bh) / 2)
    g.save(); g.fillStyle = '#fff6df'; g.shadowColor = 'rgba(29,43,85,.3)'; g.shadowBlur = 0; g.shadowOffsetX = 6; g.shadowOffsetY = 6
    g.fillRect(bx, by, bw, bh); g.shadowOffsetX = g.shadowOffsetY = 0; g.strokeStyle = '#1d2b55'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh)
    const ox = bx + 10, oy = by + 10
    PLAN.forEach((row, q) => [...row].forEach((ch, c) => {
      if (ch === '#') { g.fillStyle = q === 0 || q === 8 || c === 0 || c === 12 ? '#2f8f96' : '#d9c69b'; g.fillRect(ox + c * cell + 1, oy + q * cell + 1, cell - 2, cell - 2) }
      else if (ch === 'D') { g.fillStyle = '#8a5b41'; g.fillRect(ox + c * cell + 3, oy + q * cell + 4, cell - 6, cell - 8) }
    }))
    for (let k = 0; k < route.shown; k++) { const [q, c] = route.path[k]; g.fillStyle = '#f6b91a'; g.fillRect(ox + c * cell + 3, oy + q * cell + 3, cell - 6, cell - 6) }
    const [gq, gc] = route.path[route.path.length - 1]; g.fillStyle = '#c8322b'; g.beginPath(); g.arc(ox + (gc + .5) * cell, oy + (gq + .5) * cell, cell * .28, 0, Math.PI * 2); g.fill()
    const [q0, c0] = route.path[n], [q1, c1] = route.path[Math.min(n + 1, route.path.length - 1)], frac = route.at - n
    const wx = ox + (mix(c0, c1, frac) + .5) * cell, wy = oy + (mix(q0, q1, frac) + .5) * cell - Math.abs(Math.sin(route.at * Math.PI)) * 4
    g.fillStyle = '#1d2b55'; g.beginPath(); g.arc(wx, wy, cell * .32, 0, Math.PI * 2); g.fill(); g.restore()
  }
  /* Suri the bird in 2D */
  bird2d.tx = tall ? .16 : (.1 + (near % 3) * .06); bird2d.ty = tall ? .36 : .72
  bird2d.x = calm ? bird2d.tx : damp(bird2d.x, bird2d.tx, 4, dt); bird2d.y = calm ? bird2d.ty : damp(bird2d.y, bird2d.ty, 4, dt)
  const moving = Math.abs(bird2d.x - bird2d.tx) + Math.abs(bird2d.y - bird2d.ty) > .01
  const bx = Math.max(36, Math.min(areaW - 36, bird2d.x * areaW + aim.x * 10)), by = bird2d.y * vh + (calm ? 0 : Math.sin(t * 2.6) * 5)
  const flap = calm ? 0 : (moving ? Math.sin(t * 32) * 14 : Math.max(0, Math.sin(t * 1.1) - .9) * 55 * Math.sin(t * 28))
  g.save(); g.translate(bx, by)
  g.fillStyle = '#c8322b'; g.beginPath(); g.ellipse(0, 0, 17, 12, -.1, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#98262a'; g.beginPath(); g.moveTo(-14, 2); g.lineTo(-27, -5); g.lineTo(-24, 7); g.closePath(); g.fill()
  g.fillStyle = '#fff6df'; g.beginPath(); g.ellipse(3, 3, 10, 7, 0, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#c8322b'; g.beginPath(); g.moveTo(-4, -3); g.quadraticCurveTo(2, -16 - flap, 12, -3); g.closePath(); g.fill()
  g.fillStyle = '#f6b91a'; g.beginPath(); g.moveTo(15, -3); g.lineTo(24, 0); g.lineTo(15, 3); g.closePath(); g.fill()
  g.fillStyle = '#1d2b55'; g.beginPath(); g.arc(10, -4, 2.3, 0, Math.PI * 2); g.fill()
  g.restore()
  const sw = $('#says').offsetWidth || 190
  $('#says').style.transform = `translate(${clamp(bx - 16, 12, Math.max(12, areaW - sw - 12))}px,${clamp(by - 26, 76, vh - 40)}px) translateY(-100%)`
  /* paper confetti burst */
  for (let i = bits2d.length - 1; i >= 0; i--) {
    const b = bits2d[i]; b.life -= dt; if (b.life <= 0) { bits2d.splice(i, 1); continue }
    b.vy += 520 * dt; b.vx *= 1 - dt * .6; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt
    g.save(); g.globalAlpha = clamp(b.life); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore()
  }
}
function picture(i) { // fetches a stop's picture the first time it is needed, and the comma version once he has a tail
  const f = $$('#pics picture')[i]; if (!f) return
  const name = `/stills/${i}${turned[i] ? 'c' : ''}`; if (f.dataset.name === name) return
  f.dataset.name = name; f.innerHTML = `<source media="(max-aspect-ratio:6/5)" srcset="${name}-m.webp"><img src="${name}-w.webp" alt="" decoding="async">`
}
async function pictures() {
  live = false; root.classList.add('pictures'); measure(); size2d()
  $('#stage').addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && vw && vh) mouse.set(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2) })
  $('#stage').style.background = ''; $('#pics').innerHTML = STOPS.map(() => '<picture></picture>').join('')
  if (!BOXES[0].canvas) { await document.fonts.load('60px Shrikhand', 'Aa'); await document.fonts.load('700 60px "Baloo Da 2"', 'Aa'); await Promise.all(BOXES.map(b => paintLabel(b).then(c => { b.canvas = c }))) }
  shelf(); if (!ready) { ready = true; arrival() } here = -1; last = performance.now(); requestAnimationFrame(turnPages); root.classList.add('ready')
}
function turnPages(now) {
  requestAnimationFrame(turnPages); if (document.hidden) return
  if (resized()) { fit(); size2d() }
  pos = clamp(scrollY / seg, 0, N - 1); const dt = Math.min(.1, (now - last) / 1000 || .016), t = now / 1000, was = u, near = Math.round(pos); last = now
  u = calm ? near : damp(u, pos, 9, dt); aim.lerp(mouse, 1 - Math.exp(-3 * dt))
  if (near !== here) { arrive(near); [near, near + 1, near - 1].forEach(i => picture(i)) }
  const driftX = calm ? 0 : Math.sin(t * .45) * 6 - aim.x * 12, driftY = calm ? 0 : Math.cos(t * .35) * 4 - aim.y * 8
  $$('#pics picture').forEach((p, i) => { const d = u - i, on = clamp(1.7 - Math.abs(d) * 2.4); p.style.opacity = on; p.style.visibility = on ? 'visible' : 'hidden'; p.style.transform = calm ? '' : `translate3d(${-d * 16 + driftX * .05}%,${driftY * .05}%,0) scale(1.06)` })
  cards.forEach((c, i) => { const on = i === near && Math.abs(pos - i) < .3; c.classList.toggle('on', on); c.inert = !on })
  draw2d(t, dt, near)
  if (snd) snd.scene({ stop: near, u, speed: (u - was) * 26 / dt, fire: open >= 0, robots: awake, fast: spin > 5, below: false })
}

/* ---------- the 3D stage ---------- */
function flat() { // no 3D here: turn the cards into an ordinary page that has everything
  ready = live = false; root.classList.remove('pictures'); root.classList.add('flat'); $('#track').style.height = ''; panel('stall')
  cards.forEach(c => { c.inert = false; c.id = c.dataset.stop })
  $('#shelf').innerHTML = BOXES.map(b => `<div class="plainbox"><h3>${b.name}</h3><p>${b.what}</p><ul>${b.facts.map(f => `<li>${f}</li>`).join('')}</ul><a href="${GH + b.repo}" target="_blank" rel="noopener">See the code</a></div>`).join('')
  document.fonts.ready.then(() => { const c = document.getElementById(location.hash.slice(1)); if (c) c.scrollIntoView() })
}
let depth = 0, pos = 0, rest, gl, scene, cam, sun, hemi, lamp, flameLight, mouse = new THREE.Vector2(), aim = new THREE.Vector2(), last = 0, fly = 1, from = new THREE.Vector3(), perch = -1
const v = new THREE.Vector3(), tgt = new THREE.Vector3(), ca = new THREE.Color(), cb = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), skyT = new THREE.Color(), skyL = new THREE.Color()
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
const blend = (key, a, b, t, out) => out.copy(ca.set(HOURS[a][key])).lerp(cb.set(HOURS[b][key]), t)
function burst(x, y, z) { for (const b of W.confetti.bits) { b.p.set(x, y, z); b.v.set((Math.random() - .5) * 7, 4 + Math.random() * 5, (Math.random() - .3) * 5); b.a = Math.random() * 6 } }

const resized = () => root.clientWidth !== vw || Math.abs($('#stage').offsetHeight - vh) > 1
function fit() { measure(); scrollTo(0, (Math.abs(pos - Math.round(pos)) < .35 ? Math.round(pos) : pos) * seg) } // window changed size: stay at the same stop
function measure() {
  vw = root.clientWidth; vh = $('#stage').offsetHeight || innerHeight; seg = vh * 1.35
  $('#track').style.height = seg * (N - 1) + vh + 'px'
  if (gl) { gl.setPixelRatio(Math.min(devicePixelRatio, vw < 700 ? 1.6 : 2) * sharp); gl.setSize(vw, vh, false) }
  size2d()
}
// slower devices get a softer picture instead of a slower ride
let sharp = 1, slow = 0, frames = 0
function pace(gap) {
  if (++frames < 60 || gap > .5) return // very long gaps mean the tab was resting, not struggling
  slow = slow * .96 + gap * .04
  if (slow > .03 && sharp > .55) { sharp = Math.max(.55, sharp - .15); slow = 0; frames = 20; measure() }
  else if (slow > .15 && frames > 160) pictures().catch(flat) // under about 7 frames a second, pictures are the kinder ride
}
function frame(now) {
  if (!live) return
  requestAnimationFrame(frame); if (document.hidden) return
  if (resized()) fit()
  pos = clamp(scrollY / seg, 0, N - 1)
  const dt = Math.min(.1, (now - last) / 1000 || .016), t = now / 1000, gap = (now - last) / 1000; last = now
  /* scroll position: linger at stops, glide between them */
  const p = clamp(scrollY / seg, 0, N - 1), i0 = Math.min(N - 2, Math.floor(p)), f = p - i0, want = i0 + (calm ? Math.round(f) : smooth(clamp((f - .2) / .6)))
  u = calm ? want : damp(u, want, 6, Math.min(.5, (now - (frame.t || now)) / 1000 || .016)); frame.t = now; if (Math.abs(want - u) < .0004) u = want
  const near = Math.round(p); if (near !== here) { arrive(near) }
  cards.forEach((c, i) => { const on = Math.abs(u - i) < .2 && i === near; c.classList.toggle('on', on); c.inert = !on })
  if (down && near !== FIRES) surface()
  /* camera */
  const a = Math.min(N - 2, Math.floor(u)), b = a + 1, e = u - a, A = VIEWS[a], B = VIEWS[b], tall = vw / vh <= 1.2, k = Math.tan(16 * Math.PI / 180) * 2, asp = vw / vh
  const shot = import.meta.env.DEV && params.has('centre') // only for tools/stills.mjs
  const free = tall || shot ? 1 : clamp((vw - Math.min(452, vw * .36) - 60) / vw, .4, 1)
  let dist = tall ? Math.max(8.4 / .5 / k, 10 / (k * asp)) : Math.max(8.7 / k, 11.9 / (k * asp * free)); if (shot) dist = 19.2 / (k * asp); dist = Math.min(dist, 40) * (1 + Math.sin(e * Math.PI) * .22)
  aim.lerp(mouse, 1 - Math.exp(-3 * dt)); depth = damp(depth, down ? 1 : 0, 3.2, dt)
  const yaw = mix(A[2], B[2], e) * (1 - depth) + aim.x * .07, tilt = mix(A[3], B[3], e) * (1 - depth * .75) + aim.y * .03
  tgt.set(mix(X(a) + A[0], X(b) + B[0], e), mix(A[1], B[1], e), -.6); if (tall || shot) tgt.x += .35; tgt.y = mix(tgt.y, -3.15, depth); tgt.z = mix(tgt.z, 5.6, depth); tgt.x = mix(tgt.x, X(FIRES) + .4, depth)
  const dd = dist * mix(1, .84, depth)
  cam.position.set(tgt.x + Math.sin(yaw) * Math.cos(tilt) * dd, tgt.y + Math.sin(tilt) * dd, tgt.z + Math.cos(yaw) * Math.cos(tilt) * dd); cam.lookAt(tgt)
  cam.aspect = asp; cam.setViewOffset(vw, vh, tall ? 0 : vw * (1 - free) / 2, tall ? vh * .175 : vh * .015, vw, vh)
  /* the hour */
  const H = HOURS[a], J = HOURS[b], lit = Math.max(mix(H.lit, J.lit, e), 0); blend('top', a, b, e, skyT); blend('low', a, b, e, skyL)
  $('#stage').style.background = `linear-gradient(#${skyT.getHexString()} 4%,#${skyL.getHexString()} ${tall ? 46 : 74}%)`
  scene.fog.color.copy(skyL); scene.fog.near = dist + 13; scene.fog.far = dist + 82
  blend('sun', a, b, e, sun.color); sun.intensity = mix(H.si, J.si, e); blend('hemi', a, b, e, hemi.color); hemi.intensity = mix(H.hi, J.hi, e)
  sun.target.position.set(tgt.x, 0, 0); sun.position.set(tgt.x + mix(H.at[0], J.at[0], e), mix(H.at[1], J.at[1], e), mix(H.at[2], J.at[2], e))
  Kit.window.color.set('#4b3b39').lerp(ca.set('#ffcf5e'), clamp(lit * 1.4)); W.tramGlass.color.set('#bfe0e2').lerp(ca.set('#ffdf8a'), lit)
  lamp.position.set(X(near) + [0, -1.7, -1.6, -1.7, -3.4, -1.8, -1.2, -1.5, 1][near], 3.4, near === EXAM ? 1.4 : 1.2); lamp.intensity = lit * (near === EXAM ? 42 : 26)
  W.disc.position.set(tgt.x + (tall ? -5 : -14) + aim.x * -1, mix(H.dy, J.dy, e) + (tall ? 5 : 0), -72); blend('disc', a, b, e, W.disc.material.color); W.halo.material.color.copy(W.disc.material.color); W.stars.position.x = tgt.x; W.stars.material.opacity = clamp((lit - .6) * 2.6)
  W.clouds.forEach((c, i) => { c.position.x += dt * .22 * (1 + i % 3 * .4); if (c.position.x > X(END) + 40) c.position.x = -40; c.material.emissive.copy(skyL).multiplyScalar(.45) })
  /* tram, wheels, bird */
  const tx = tgt.x * (1 - depth) + X(FIRES) * depth - (shot ? 3.2 : tall ? 2.1 + clamp(asp - .5) * 4 : 4.7), dx = tx - W.tram.position.x; W.tram.position.x = tx; W.tram.position.y = -.16 + (Math.abs(dx) > .004 && !calm ? Math.sin(t * 40) * .012 : 0); W.wheels.forEach(w => w.rotation.z -= dx / .17)
  const shoulder = u < .12, spot = shoulder ? 0 : 1; if (spot !== perch) { from.copy(W.bird.position); fly = perch < 0 ? 1 : 0; perch = spot }
  shoulder ? v.set(3.5, 2.98, .4) : v.set(tx + .7, 1.36, 4.55); fly = Math.min(1, fly + dt / 1.1); const s = smooth(fly)
  W.bird.position.copy(from).lerp(v, s); W.bird.position.y += Math.sin(s * Math.PI) * 1.6 + (calm ? 0 : Math.max(0, Math.sin(t * 2.1)) * .035); W.bird.rotation.y = Math.sin(t * .7) * .28 - .35
  const flap = fly < 1 ? Math.sin(t * 42) * 1.1 : Math.max(0, Math.sin(t * .9) - .93) * 9 * Math.sin(t * 36); W.bird.wings.forEach((w, i) => w.rotation.x = (i ? -1 : 1) * flap)
  v.copy(W.bird.position); v.y += shoulder ? -.12 : .92; v.project(cam); const bw = $('#says').offsetWidth || 200; $('#says').style.transform = `translate(${clamp((v.x + 1) / 2 * vw + (shoulder && !tall ? 6 : -20), 10, vw * (tall ? 1 : free) - bw - (tall ? 10 : 0))}px,${clamp((1 - v.y) / 2 * vh, 120, vh)}px) translateY(${shoulder ? 0 : -100}%)`
  /* full stops: hop while waiting, wag once they have a tail */
  W.stops.forEach((o, i) => {
    if (!o || Math.abs(u - i) > 1) return
    o.t = damp(o.t, o.on ? 1 : 0, 5, dt); o.tail.scale.setScalar(Math.max(.001, o.t * (1 + Math.sin(o.t * Math.PI) * .25))); o.tie.visible = o.t < .5; o.mouth.rotation.z = o.t > .5 ? Math.PI : 0; o.mouth.position.y = o.t > .5 ? -.17 : -.26
    const hop = calm ? 0 : Math.abs(Math.sin(t * (o.on ? 3.4 : 1.6) + i)) * (o.on ? .22 : .07); o.body.position.y = hop + o.t * .52; o.body.rotation.z = o.on && !calm ? Math.sin(t * 5) * .1 : 0; o.pupils.forEach(([p, x]) => { p.position.x = x + aim.x * .05; p.position.y = .1 - aim.y * .05 })
  })
  /* each stop's own business */
  if (Math.abs(u - 0) < 1) { W.cab.position.x = 9.2 - smooth(clamp(1 - u * 2)) * .4; }
  if (Math.abs(u - CLOCK) < 1) { W.hands[0].rotation.z -= dt * spin; W.hands[1].rotation.z -= dt * spin / 12 }
  W.train.visible = Math.abs(u - STATION) < 1.3; if (W.train.visible) W.train.position.x = -14 - Math.max(0, STATION - u) * 78 + Math.max(0, u - STATION - .1) * 60
  if (route && Math.abs(u - MAP) < 1) { // light the way, one tile at a time
    route.at = Math.min(route.path.length - 1, route.at + dt * (calm ? 99 : 9)); const n = Math.floor(route.at)
    while (route.shown <= n) { const [q, c] = route.path[route.shown], [x, z] = W.model.at(c, q); W.tiles[route.shown].position.set(x, .05, z); W.tiles[route.shown].visible = true; play(route.shown === route.path.length - 1 ? 'found' : 'step', route.shown); route.shown++ }
    const [q0, c0] = route.path[n], [q1, c1] = route.path[Math.min(n + 1, route.path.length - 1)], g = route.at - n, [ax, az] = W.model.at(c0, q0), [bx, bz] = W.model.at(c1, q1); W.walker.position.set(mix(ax, bx, g), .08 + Math.abs(Math.sin(route.at * Math.PI)) * .08, mix(az, bz, g))
  }
  if (Math.abs(u - FIRES) < 1) {
    W.boxes.forEach((o, i) => { const on = i === open; v.set(tall ? -1.2 : -1.3, tall ? 3.5 : 3.1, 2.7); if (!on) v.copy(o.home); o.position.lerp(v, 1 - Math.exp(-7 * dt)); const sc = damp(o.scale.x, on ? 2.05 : 1, 7, dt); o.scale.setScalar(sc); o.turn = damp(o.turn || 0, on ? Math.PI * 2 : 0, 4.5, dt); o.rotation.y = o.turn + (on ? Math.sin(t * .8) * .12 : 0); o.drawer.position.x = damp(o.drawer.position.x, on && o.turn > 5.2 ? .78 : 0, 6, dt) })
    const lit5 = open >= 0 && W.boxes[open].drawer.position.x > .45; if (lit5 && !struck) { struck = true; play('match') } W.flame.visible = lit5; if (lit5) { W.flame.position.set(tall ? 1.35 : 2.35, tall ? 4.4 : 3.6, 3.1); W.flame.rotation.z = -.16; W.fire.scale.set(1 + Math.sin(t * 13) * .08, 1 + Math.sin(t * 17) * .13, 1); flameLight.position.set(X(FIRES) + 1.9, 4.4, 4.3) } flameLight.intensity = damp(flameLight.intensity, lit5 ? 34 + Math.sin(t * 21) * 6 : 0, 9, dt)
    const lift = damp(W.lid.position.x, depth > .02 || W.hole.hot ? .95 : 0, 7, dt); W.lid.position.x = lift; W.lid.position.y = lift * .05; W.under.intensity = 60 * depth + 12
    W.gears.forEach(g => g.rotation.z += dt * .9 * g.dir); W.mail.forEach((m, i) => { m.position.x += dt * 1.5; if (m.position.x > 7.2) m.position.x = -6.2; m.position.y = -4.65 + Math.abs(Math.sin(t * 7 + i)) * .1 })
  } else flameLight.intensity = 0
  if (Math.abs(u - PROMISE) < 1) { const q = awake ? 3.4 : .5; W.parcels.forEach(m => { m.position.x += dt * q; if (m.position.x > 3.4) m.position.x -= 9.6 }); W.robots.forEach((r, i) => { r.arms.forEach((m, j) => m.rotation.x = -1.05 + (awake ? Math.sin(t * 9 + i * 2 + j * Math.PI) * .55 : Math.sin(t * 1.2 + i) * .05)); r.head.rotation.y = awake ? Math.sin(t * 3 + i) * .35 : .1; r.head.rotation.x = awake ? 0 : .28 }) }
  if (u > PROMISE) W.cursor.visible = Math.sin(t * 5) > -.2
  W.kites.forEach((o, i) => { o.position.set(o.base.x + Math.sin(t * .6 + i) * .5, o.base.y + Math.sin(t * .9 + i * 2) * .35, o.base.z); o.rotation.z = Math.sin(t * .8 + i) * .22 })
  if (W.confetti.bits[0].p.y > -20) { W.confetti.bits.forEach((b, i) => { b.v.y -= 9 * dt; b.v.multiplyScalar(1 - dt * .9); b.p.addScaledVector(b.v, dt); b.a += dt * 7; W.confetti.setMatrixAt(i, M.compose(b.p, Q.setFromEuler(E.set(b.a, b.a * .7, i)), one)) }); W.confetti.instanceMatrix.needsUpdate = true }
  if (snd) snd.scene({ stop: near, u, speed: down ? 0 : dx / dt, fire: open >= 0 && struck, robots: awake, fast: spin > 5, below: depth > .5 })
  gl.render(scene, cam); if (import.meta.env.DEV) window.lane = { turn, near, u, shotReady: Math.abs(u - near) < .001 }; else pace(gap)
}
const ray = new THREE.Raycaster()
function hit(e) { mouse.set(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2); ray.setFromCamera(mouse, cam); const near = W.act.filter(o => o === W.bird || Math.abs(o.getWorldPosition(v).x - X(here)) < 12); const h = ray.intersectObjects(near, true)[0]; return h && h.object.userData.act }
function begin() {
  const st = $('#stage'); st.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const a = hit(e); st.style.cursor = a ? 'pointer' : ''; W.hole.hot = a === 'hole'; W.boxes.forEach((o, i) => { if (i !== open) o.position.z = a === 'box' + i ? -1.55 : o.position.z }) })
  st.addEventListener('click', e => { const a = hit(e); if (!a || down) return; if (a === 'hole') descend(); else if (a === 'model') guide(); else if (a === 'bird') { fly = 0; from.copy(W.bird.position); say(['I am the project manager.', 'Fares, please. One comma each.', 'He talks to me when the code breaks.'][Math.floor(Math.random() * 3)]) } else if (a.startsWith('stop')) turn(+a.slice(4)); else if (a.startsWith('box')) open === +a.slice(3) ? shut(true) : light(+a.slice(3)) })
  shelf()
}
function shelf() {
  $('#shelf').innerHTML = BOXES.map((b, i) => `<button type="button" data-i="${i}" aria-label="Open ${b.name}"></button>`).join(''); $$('#shelf button').forEach((b, i) => { b.append(copy(BOXES[i].canvas)); b.onclick = () => light(i) })
}
function arrival() { const i = STOPS.findIndex(s => '#' + s.id === location.hash); if (i > 0) { u = pos = i; scrollTo(0, i * seg) } else u = pos = clamp(scrollY / seg, 0, N - 1) }
async function start() {
  try { gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap }
  catch { gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, alpha: true, powerPreference: 'default' }) }
  scene = new THREE.Scene(); scene.fog = new THREE.Fog('#fff', 30, 110); cam = new THREE.PerspectiveCamera(32, 1, 1, 220)
  sun = new THREE.DirectionalLight('#fff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -13, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 3; hemi = new THREE.HemisphereLight('#fff', '#a5876f', 1.6); lamp = new THREE.PointLight('#ffc46b', 0, 17, 1.6); flameLight = new THREE.PointLight('#ff9b3d', 0, 16, 1.5); scene.add(sun, sun.target, hemi, lamp, flameLight)
  // graphics can be taken away mid-ride (a driver crash, a laptop waking up): wait for them, or carry on in pictures
  let lost; $('#gl').addEventListener('webglcontextlost', e => { e.preventDefault(); live = false; lost = setTimeout(() => pictures().catch(flat), 2500) })
  $('#gl').addEventListener('webglcontextrestored', () => { clearTimeout(lost); if (ready && !root.classList.contains('pictures')) { live = true; last = performance.now(); requestAnimationFrame(frame) } })
  measure()
  await Promise.all([['60px Shrikhand', 'Aa'], ['60px Galada', 'কমা লেন নতুন ও পুরনো বই মানচিত্র ঘর ঘড়ি সারাই দেশলাই পার্সেল ডাক'], ['700 60px "Baloo Da 2"', 'Aaখড়গপুর'], ['500 60px "Baloo Da 2"', 'Aa']].map(([f, t]) => document.fonts.load(f, t).catch(() => {})))
  await buildLane(scene, n => { $('#bar').style.width = n * 100 + '%' })
  if (gl.getContext().isContextLost()) throw new Error('graphics were lost while loading')
  measure(); begin(); ready = live = true; arrival()
  W.tram.position.x = X(u)
  requestAnimationFrame(frame); root.classList.add('ready')
}
cards.forEach((c, i) => { if (i) c.inert = true }); cards[0].classList.add('on')
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
// ?pictures and ?plain show the two fallbacks on purpose
if (params.has('plain')) flat()
else (params.has('pictures') ? Promise.reject(new Error('pictures requested')) : start()).catch(e => { console.info('Comma Lane is running in pictures:', e.message); return pictures() }).catch(e => { console.error(e); flat() })

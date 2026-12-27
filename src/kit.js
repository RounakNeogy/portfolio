import * as THREE from 'three'
// The paper-craft kit: merged solid geometry, painted signs, matchbox labels and thick paper cutouts.
const range = n => Array.from({ length: n }, (_, i) => i)
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const C = { ink: '#1d2b55', cream: '#fff6df', red: '#c8322b', red2: '#98262a', yellow: '#f6b91a', yellow2: '#d8950f', blue: '#2b5fa8', iron: '#2a2636', trim: '#f4e6c9', trim2: '#cdb893', shutter: '#1f7058', shutter2: '#155241',
  ochre: '#e9b451', rose: '#e58f7b', mint: '#9fcaa4', chalk: '#ecdcb9', sky: '#7fb6cf', brick: '#b65a42', wood: '#7b4d37', wood2: '#54332a', kerb: '#cbb99a', road: '#625c6b', purple: '#8b72b4', purple2: '#6a5394', leaf: '#4c8a4a', teal: '#2f8f96', orange: '#ee7f2d' }

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3()
class Kit { // collects coloured shapes and hands back one mesh
  constructor() { this.p = []; this.n = []; this.c = [] }
  put(geo, col, m) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m)
    const c = new THREE.Color(col), P = g.attributes.position.array, N = g.attributes.normal.array
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]) }
    for (let i = 0; i < P.length; i += 3) this.c.push(c.r, c.g, c.b)
    return this
  }
  at(geo, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { return this.put(geo, col, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz))) }
  box(w, h, d, col, x, y, z, rx, ry, rz) { return this.at(Kit.B, col, x, y + h / 2, z, rx, ry, rz, w, h, d) } // y is the bottom
  cyl(r1, r2, h, col, x, y, z, rx, ry, rz, seg = 14) { return this.at(new THREE.CylinderGeometry(r1, r2, h, seg), col, x, y, z, rx, ry, rz) } // y is the centre
  ball(r, col, x, y, z, sx = 1, sy = 1, sz = 1, seg = 18) { return this.at(new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), col, x, y, z, 0, 0, 0, sx, sy, sz) }
  beam(a, b, t, col) { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); return this.put(Kit.B, col, new THREE.Matrix4().compose(A.addScaledVector(D, .5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), D.normalize()), new THREE.Vector3(t, t, L))) }
  shape(pts, d, col, x, y, z, rx, ry, rz) { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); return this.at(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }), col, x, y, z, rx, ry, rz) }
  mesh(mat = Kit.paper, shadow = true) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = shadow; return m
  }
}
Kit.B = new THREE.BoxGeometry(1, 1, 1)
Kit.paper = new THREE.MeshLambertMaterial({ vertexColors: true })
Kit.window = new THREE.MeshBasicMaterial({ color: '#fff' }) // dark by day, lit by night
Kit.lamp = new THREE.MeshBasicMaterial({ color: '#fff0b0' })

/* ---------- canvas textures ---------- */
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
const SH = 'Shrikhand, Georgia, serif', GA = 'Galada, "Baloo Da 2", serif', BA = '"Baloo Da 2", system-ui, sans-serif'
function fit(g, text, font, size, max) { const [w, f] = /^\d/.test(font) ? [font.slice(0, 4), font.slice(4)] : ['', font]; do { g.font = w + size + 'px ' + f; size -= 2 } while (g.measureText(text).width > max && size > 10); return size }
// lines: [text, font, size, colour, y (0..1), shadow colour]
function sign(w, h, bg, edge, lines) {
  const t = tex(w, h, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = edge; g.lineWidth = h * .045; g.strokeRect(h * .07, h * .07, w - h * .14, h - h * .14)
    g.textAlign = 'center'; g.textBaseline = 'middle'
    for (const [s, f, size, col, y, sh] of lines) { fit(g, s, f, size, w - h * .4); if (sh) { g.fillStyle = sh; g.fillText(s, w / 2 + size * .05, y * h + size * .06) } g.fillStyle = col; g.fillText(s, w / 2, y * h) }
  })
  return new THREE.MeshLambertMaterial({ map: t })
}
function board(w, h, d, mat, x, y, z, side = C.iron) { // a box with a painted front; y is the bottom
  const s = new THREE.MeshLambertMaterial({ color: side }), m = new THREE.Mesh(Kit.B, [s, s, s, s, mat, s]); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; return m
}
// Thick paper: the same cutout stacked a few times, so its white edge gets real depth
function cutout(map, w, h, layers = 6, step = .03) {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), mat = new THREE.MeshLambertMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, emissive: '#fff', emissiveMap: map, emissiveIntensity: .16 })
  for (const i of range(layers)) { const m = new THREE.Mesh(geo, mat); m.position.z = -i * step; m.castShadow = i === 0; m.receiveShadow = i === 0; g.add(m) }
  g.mat = mat; return g
}
function letters(rows, size, fill, shade) { // cut-out words with a sticker edge
  const W = 1400, lh = size * .98, H = Math.round(lh * rows.length + size * .5), t = tex(W, H, g => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'
    const each = fn => rows.forEach((r, i) => { g.font = size + 'px ' + SH; fn(r, W / 2, size * .7 + i * lh) })
    each((r, x, y) => { g.strokeStyle = C.cream; g.lineWidth = size * .2; g.strokeText(r, x + 6, y + 8) })
    each((r, x, y) => { g.fillStyle = shade; for (const k of range(16)) g.fillText(r, x + k, y + k) })
    each((r, x, y) => { g.fillStyle = fill; g.fillText(r, x, y) })
  }); return { map: t, ratio: W / H }
}

/* ---------- matchbox labels: SVG picture plus canvas lettering ---------- */
const rays = (c, n = 20) => range(n).map(i => `<path transform="rotate(${i * 360 / n} 120 86)" d="M120 86l-5-44h10z" fill="${c}"/>`).join('')
const ART = {
  banyan: ['#276449', '#ffe9b0', `${rays('#2f7556')}<g stroke="#8a5a3c" stroke-linecap="round" fill="none"><path d="M120 122V78" stroke-width="13"/><path d="M92 122V84M148 122V84" stroke-width="7"/><path d="M68 120V88M172 120V88M106 122V90M134 122V90" stroke-width="3.5"/></g><path d="M44 88q-6-20 16-24q8-18 32-14q12-12 34-4q26-8 36 10q24 0 24 18q10 16-14 18q-60 8-128-4z" fill="#7fbf62"/><path d="M56 84q40-14 64 0t62-4" stroke="#4f9a49" stroke-width="5" fill="none"/>${[62, 90, 118, 146, 174].map(x => `<rect x="${x - 9}" y="114" width="17" height="10" fill="#ffe9b0"/>`).join('')}<path d="M54 125h134" stroke="#ffe9b0" stroke-width="2.5"/>`],
  shell: ['#c8322b', '#ffe9b0', `${rays('#e2583f')}<path d="M70 92q6-34 44-38q34-4 48 18q14 0 22-8q-2 22-20 34q-20 22-54 18q-34-2-40-24z" fill="#fff6df"/><path d="M76 92q14-26 40-24q22 4 18 20q-6 14-22 10q-12-6-4-14M150 74q10 14 0 34M166 74q4 12-4 24" fill="none" stroke="#c8322b" stroke-width="3.5" stroke-linecap="round"/><path d="M96 112q30 10 60-8" stroke="#f0b63f" stroke-width="5" fill="none"/>`],
  parrots: ['#f3b72e', '#164a3c', range(2).map(i => `<g ${i ? 'transform="matrix(-1 0 0 1 240 0)"' : ''}><path d="M52 124q-6-30 8-52q8-24 28-20q12 4 10 18q0 32-24 44l-12 14z" fill="#1f7a56"/><path d="M60 76q22 4 18 34q-16 6-22-4z" fill="#0f5a3e"/><path d="M96 60q14 2 8 16q-6-2-10-6z" fill="#c8322b"/><circle cx="85" cy="62" r="4" fill="#fff6df"/><circle cx="86" cy="62" r="2" fill="#111"/></g>`).join('') + '<path d="M104 72l12 34M136 72l-12 34" stroke="#c8322b" stroke-width="5" stroke-linecap="round"/><path d="M84 114h72M94 122h52" stroke="#164a3c" stroke-width="3"/>'],
  owl: ['#2c3b78', '#ffe18a', `<circle cx="186" cy="62" r="14" fill="#ffe18a"/><circle cx="192" cy="58" r="13" fill="#2c3b78"/><path d="M92 52l10 9q18-8 36 0l10-9q6 20 0 36q-6 22-28 22t-28-22q-6-16 0-36z" fill="#b98a5a"/><circle cx="108" cy="74" r="12" fill="#fff6df"/><circle cx="132" cy="74" r="12" fill="#fff6df"/><circle cx="108" cy="76" r="5" fill="#111"/><circle cx="132" cy="76" r="5" fill="#111"/><path d="M116 84h8l-4 8z" fill="#f3b72e"/><path d="M58 98q32-10 62 8q30-18 62-8v24q-32-10-62 6q-30-16-62-6z" fill="#fff6df"/><path d="M120 106v22M70 106q22-4 40 6M130 112q20-10 42-6" stroke="#c8322b" stroke-width="2.5" fill="none"/>`],
  fish: ['#f2a08c', '#1d2b55', '<path d="M42 84q40-44 104-20q20 8 30 20l28-22q-6 24 0 46l-28-20q-40 44-104 18q-20-8-30-22z" fill="#fff6df" stroke="#1d2b55" stroke-width="3"/><circle cx="66" cy="80" r="5" fill="#1d2b55"/><path d="M82 66q10 18 0 38" stroke="#1d2b55" stroke-width="3" fill="none"/><path d="M96 50l64 10-6 58-66-6z" fill="#f7e6c2" stroke="#1d2b55" stroke-width="2.5"/><path d="M106 64l44 7" stroke="#c8322b" stroke-width="8"/><path d="M102 80l48 8M101 90l46 7M100 100l30 5" stroke="#1d2b55" stroke-width="2.5"/>'],
  mouse: ['#ee7f2d', '#1d2b55', '<g transform="translate(52 48) scale(1.25)"><path d="M6 58V28Q8 4 34 6q10-8 22-2q14 8 11 28q-1 14 8 18" fill="none" stroke="#1d2b55" stroke-width="8" stroke-linecap="round"/><path d="M2 34Q4 4 34 6q10-8 22-2q14 8 11 26l-14 8v20H40V46H20v12H4z" fill="#1d2b55"/><path d="M40 13q14 2 9 24q-14 0-16-15z" fill="#f7c27a"/><circle cx="58" cy="17" r="2.6" fill="#fff6df"/><path d="M10 7h24v15H8z" fill="#c8322b"/></g><g fill="#fff6df"><ellipse cx="180" cy="113" rx="15" ry="9"/><circle cx="168" cy="103" r="5.5"/><path d="M164 114l-10 2 12 4z"/></g><circle cx="169" cy="110" r="1.8" fill="#111"/><path d="M194 114q14 2 12-12" stroke="#fff6df" stroke-width="2.5" fill="none"/><path d="M36 124h170" stroke="#1d2b55" stroke-width="3"/>'],
  tiger: ['#5b3d86', '#ffe18a', `<rect x="36" y="56" width="168" height="66" fill="#cfe3bd"/><rect x="41" y="61" width="158" height="56" fill="none" stroke="#2c5b38" stroke-width="2"/><circle cx="88" cy="58" r="11" fill="#ee9a2d"/><circle cx="152" cy="58" r="11" fill="#ee9a2d"/><path d="M80 80q0-34 40-34t40 34q0 42-40 42t-40-42z" fill="#ee9a2d"/><path d="M100 96q20-14 40 0q0 22-20 22t-20-22z" fill="#fff6df"/><path d="M120 48v14M108 50l3 12M132 50l-3 12M82 76l14 4M82 90l14-2M158 76l-14 4M158 90l-14-2" stroke="#1c1020" stroke-width="5" stroke-linecap="round"/><circle cx="104" cy="80" r="7" fill="#ffe18a"/><circle cx="136" cy="80" r="7" fill="#ffe18a"/><circle cx="104" cy="80" r="3" fill="#111"/><circle cx="136" cy="80" r="3" fill="#111"/><path d="M114 94h12l-6 8z" fill="#c8322b"/><path d="M120 102q-8 8-13 2M120 102q8 8 13 2" stroke="#1c1020" stroke-width="2.5" fill="none"/>`],
  lock: ['#1f6f78', '#ffeebc', `${rays('#2d8790', 16)}<path d="M96 80V66q0-20 24-20t24 20v14" fill="none" stroke="#ffeebc" stroke-width="10"/><rect x="80" y="76" width="80" height="48" rx="7" fill="#f3b72e"/><circle cx="120" cy="100" r="18" fill="#fff6df" stroke="#1d2b55" stroke-width="3"/><path d="M120 100V87M120 100l4-9" stroke="#c8322b" stroke-width="4" fill="none" stroke-linecap="round"/>`],
}
async function paintLabel(b) { // returns a canvas used both in 3D and on the page
  const [bg, ink, art] = ART[b.art], c = document.createElement('canvas'); c.width = 720; c.height = 480
  const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480" viewBox="0 0 240 160"><rect width="240" height="160" fill="${bg}"/><rect x="7" y="7" width="226" height="146" fill="none" stroke="${ink}" stroke-width="3"/><rect x="12" y="12" width="216" height="136" fill="none" stroke="${ink}" stroke-width="1.2"/>${art}</svg>`)
  await im.decode(); const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.fillStyle = ink; g.textAlign = 'center'
  fit(g, b.brand, SH, 72, 610); g.fillText(b.brand, 360, 108); g.font = '700 42px ' + BA; g.fillText(b.name, 360, 430); return c
}

/* ---------- north Kolkata house, front wall at z = -4 ---------- */
function house(k, lit, x, w, h, wall, seed) {
  const r = rnd(seed), F = -4, cols = Math.max(2, Math.round(w / 2.5)), gap = w / cols, floors = Math.floor((h - 1.2) / 3.1)
  k.box(w, h, 5, C[wall], x + w / 2, 0, F - 2.5)
  k.box(w + .3, .32, 5.3, C.trim, x + w / 2, h, F - 2.45); k.box(w + .2, .14, 5.2, C.trim, x + w / 2, h + 1.02, F - 2.5)
  for (const i of range(Math.floor(w / .42))) k.cyl(.07, .12, .7, C.trim, x + .25 + i * .42, h + .67, F - .05, 0, 0, 0, 6)
  k.box(w + .1, .35, .14, C.trim2, x + w / 2, 0, F + .05)
  for (const i of range(3)) if (r() > .4) k.box(.5 + r(), .3 + r() * .4, .04, C.brick, x + 1 + r() * (w - 2), 1 + r() * (h - 2.4), F + .01)
  for (const f of range(floors)) {
    const y = .95 + f * 3.1
    if (f) k.box(w, .16, .2, C.trim, x + w / 2, y - .75, F + .08)
    const bal = f && r() > .35
    for (const c of range(cols)) {
      const cx = x + gap * (c + .5), open = r() > .5
      k.box(1.34, .14, .24, C.trim, cx, y - .14, F + .1); k.box(1.24, 1.9, .08, C.trim, cx, y, F + .03)
      const arch = new THREE.Shape(); arch.absarc(0, 0, .67, 0, Math.PI); k.shape(arch, .1, C.trim, cx, y + 1.86, F)
      const pane = new THREE.Shape(); pane.absarc(0, 0, .48, 0, Math.PI); (r() > .3 ? lit : k).shape(pane, .04, C.shutter2, cx, y + 1.86, F + .09)
      if (open) lit.box(1, 1.8, .04, '#fff', cx, y + .04, F + .07)
      for (const s of [-1, 1]) {
        const a = open ? s * (1.1 + r() * .5) : 0, hx = cx + s * .5, px = open ? hx + s * .25 * Math.cos(a) : cx + s * .25, pz = F + .12 + (open ? Math.abs(Math.sin(a)) * .25 : 0)
        k.box(.5, 1.8, .06, C.shutter, px, y + .04, pz, 0, open ? -a : 0, 0)
        for (const j of range(8)) k.box(.38, .05, .09, C.shutter2, px, y + .2 + j * .2, pz, 0, open ? -a : 0, 0)
      }
    }
    if (bal) {
      const bw = w - .7, bx = x + w / 2, by = y - .3
      k.box(bw, .14, 1.05, C.trim, bx, by, F + .55); k.box(bw, .06, .07, C.iron, bx, by + .95, F + 1.03)
      for (const i of range(Math.floor(bw / .2))) k.box(.035, .85, .035, C.iron, bx - bw / 2 + .1 + i * .2, by + .12, F + 1.03)
      for (const s of [-1, 1]) k.box(.05, .06, 1, C.iron, bx + s * bw / 2, by + .95, F + .55).box(.16, .5, .7, C.trim2, bx + s * (bw / 2 - .4), by - .48, F + .35)
      if (r() > .4) { const px = bx - bw / 2 + .5 + r() * (bw - 1); k.cyl(.16, .11, .28, C.brick, px, by + .28, F + .75); k.ball(.3, C.leaf, px, by + .66, F + .75, 1, 1.1, 1, 8) }
      if (r() > .5) for (const i of range(4)) k.box(.42, .6 + r() * .25, .04, [C.red, C.cream, C.blue, C.yellow][i], bx - .9 + i * .56, by + .3, F + 1.09)
    }
  }
  if (r() > .4) { k.cyl(.62, .62, 1.2, C.iron, x + w * .7, h + 1.5, F - 2.4); k.cyl(.3, .66, .22, C.iron, x + w * .7, h + 2.2, F - 2.4) }
}

/* ---------- shop: open box with counter, striped awning and a painted board ---------- */
function shop(k, x, w, h, col, signMat, group) {
  const z0 = -4, d = 2.9, zf = z0 + d
  k.box(w, h, .12, C.wood, x, 0, z0 + .1); k.box(w, .16, d, C.wood2, x, 0, z0 + d / 2); k.box(w + .3, .2, d + .3, col, x, h, z0 + d / 2)
  for (const s of [-1, 1]) k.box(.2, h, d, col, x + s * w / 2, 0, z0 + d / 2)
  const n = Math.round((w + .5) / .52), sw = (w + .5) / n
  for (const i of range(n)) {
    const cx = x - (w + .5) / 2 + sw * (i + .5), c = i % 2 ? C.cream : C.red
    k.box(sw, .06, 1.25, c, cx, h - .32, zf + .48, .42)
    const s = new THREE.Shape(); s.moveTo(-sw / 2, 0); s.lineTo(-sw / 2, -.16); s.absarc(0, -.16, sw / 2, Math.PI, 2 * Math.PI); s.lineTo(sw / 2, 0); k.shape(s, .05, c, cx, h - .5, zf + 1.04)
  }
  group.add(board(w + .3, 1.35, .22, signMat, x, h + .2, zf + .06, col))
}

/* ---------- characters ---------- */
function makeBird() {
  const g = new THREE.Group(), k = new Kit()
  k.ball(.3, C.purple, 0, .36, 0, 1.12, .95, .9); k.ball(.2, C.purple, .24, .64, 0); k.ball(.2, '#a992cf', .1, .3, .06, 1.1, .8, .95)
  k.at(new THREE.ConeGeometry(.065, .24, 8), '#ee9a2d', .52, .62, 0, 0, 0, -Math.PI / 2); k.box(.36, .06, .2, C.purple2, -.42, .3, 0, 0, 0, .3)
  for (const s of [-1, 1]) { k.ball(.066, '#fffaf0', .33, .69, s * .13); k.ball(.034, '#140f1c', .375, .695, s * .16); k.box(.03, .16, .03, C.iron, .02, 0, s * .09); k.box(.13, .025, .05, C.iron, .06, 0, s * .09) }
  k.cyl(.17, .18, .1, C.red, .22, .85, 0); k.cyl(.19, .19, .03, C.iron, .27, .8, 0); k.box(.06, .06, .02, C.yellow, .4, .83, 0) // the conductor's cap
  g.add(k.mesh()); g.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(.02, .46, s * .22); w.add(new Kit().ball(.24, C.purple2, -.08, -.08, s * .04, 1.15, .72, .2).mesh()); g.add(w); return w }); return g
}
function makeStop(size = 1) { // the Full Stop, with a tail folded away inside
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const black = new THREE.MeshStandardMaterial({ color: '#17131f', roughness: .38 })
  const head = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 24), black); head.position.y = .6; head.castShadow = true; body.add(head)
  const s = new THREE.Shape(); s.moveTo(.6, .06); s.bezierCurveTo(.66, -.55, .2, -1, -.42, -1.16); s.bezierCurveTo(.02, -.78, .14, -.4, -.12, -.1); s.closePath()
  const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3, curveSegments: 14 }), black); tail.position.set(0, .6, -.15); tail.scale.setScalar(.001); tail.castShadow = true; body.add(tail)
  const face = new THREE.Group(); face.position.y = .66; body.add(face); g.pupils = []
  for (const e of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(.17, 18, 14), new THREE.MeshLambertMaterial({ color: '#fffaf0', emissive: '#6a6558' })); w.position.set(e * .2, .1, .47); w.scale.z = .5; face.add(w)
    const p = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 10), new THREE.MeshBasicMaterial({ color: '#140f1c' })); p.position.set(e * .2, .1, .56); face.add(p); g.pupils.push([p, e * .2])
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(.13, .026, 8, 16, Math.PI), new THREE.MeshBasicMaterial({ color: '#fffaf0' })); mouth.position.set(0, -.24, .575); face.add(mouth)
  const tie = new Kit().shape([[-.1, .06], [.1, .06], [.07, -.08], [.13, -.42], [0, -.55], [-.13, -.42], [-.07, -.08]], .05, C.red, 0, 0, 0).mesh(); tie.position.set(0, .26, .5); tie.scale.setScalar(.62); tie.rotation.x = .5; body.add(tie)
  Object.assign(g, { body, tail, mouth, tie, t: 0, on: false }); g.scale.setScalar(size); return g
}
function makeRobot(col) {
  const g = new THREE.Group(), k = new Kit()
  k.box(1, 1.15, .7, col, 0, .8, 0).box(.7, .5, .06, C.cream, 0, 1.15, .36).cyl(.1, .1, .05, C.red, -.18, 1.4, .4, Math.PI / 2).cyl(.1, .1, .05, C.yellow, .18, 1.4, .4, Math.PI / 2).box(.5, .06, .05, C.iron, 0, .95, .37)
  for (const s of [-1, 1]) k.box(.28, .7, .32, C.trim2, s * .26, .12, 0).box(.38, .18, .55, C.red, s * .26, 0, .08)
  const h = new THREE.Group(), hk = new Kit().box(.82, .62, .62, C.trim, 0, 0, 0).cyl(.03, .03, .3, C.iron, 0, .75, 0).ball(.08, C.red, 0, .92, 0).box(.34, .06, .05, C.red, 0, .12, .32)
  for (const s of [-1, 1]) hk.ball(.13, '#fff', s * .19, .38, .3).ball(.06, '#111', s * .19, .37, .41).cyl(.12, .12, .1, C.red, s * .46, .32, 0, 0, 0, Math.PI / 2)
  h.add(hk.mesh()); h.position.y = 2.02; g.add(k.mesh(), h); g.head = h
  g.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .6, 1.78, 0); a.add(new Kit().box(.2, .9, .24, col, 0, -.9, 0).box(.32, .2, .34, C.red, 0, -1.06, 0).mesh()); a.rotation.x = -1; g.add(a); return a }); return g
}

export { Kit, C, range, rnd, tex, sign, board, cutout, letters, paintLabel, house, shop, makeBird, makeStop, makeRobot, ART, SH, GA, BA }

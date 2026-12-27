import * as THREE from 'three'
import { Kit, C, range, rnd, tex, sign, board, cutout, letters, paintLabel, house, shop, makeBird, makeStop, makeRobot, ART, SH, GA, BA } from './kit.js'
import { STOPS, BOXES } from './story.js'

// Builds the lane as one long paper diorama. Stop i stands at x = i * GAP.
export const GAP = 26, X = i => i * GAP
// The Map Room's office: # wall, D desk, everything else is floor. The way in is at the bottom.
export const PLAN = ['#############', '#D..#D..#..D#', '#...#...#...#', '##.###.###.##', '#...........#', '##.###.###.##', '#...#...#...#', '#D..#..D#..D#', '#####.#######']
// Morning at the start, night at the exam, dawn at the station, sunset at the last word
export const HOURS = [
  { top: '#69bfc4', low: '#f6e6bd', sun: '#ffe6b8', si: 2.5, hemi: '#dff3f0', hi: 1.75, lit: 0, at: [-9, 12, 12], disc: '#ffd34d', dy: 15 },
  { top: '#54b4c6', low: '#d3ecd8', sun: '#fff4dc', si: 2.7, hemi: '#e2f5f5', hi: 1.8, lit: 0, at: [-4, 15, 11], disc: '#ffd34d', dy: 22 },
  { top: '#5fb8c2', low: '#f4ecc4', sun: '#fff0cc', si: 2.7, hemi: '#eaf5ea', hi: 1.75, lit: 0, at: [3, 14, 11], disc: '#ffd34d', dy: 20 },
  { top: '#74b9b0', low: '#ffd48f', sun: '#ffd08a', si: 2.7, hemi: '#fdebcf', hi: 1.55, lit: .1, at: [9, 11, 11], disc: '#ffc23a', dy: 15 },
  { top: '#101942', low: '#404690', sun: '#8fa5ff', si: 1.05, hemi: '#5a66b4', hi: 1.15, lit: 1, at: [-7, 13, 10], disc: '#fff3cf', dy: 17 },
  { top: '#6f7fc0', low: '#ffb79c', sun: '#ffc3a0', si: 2.1, hemi: '#d9cdf0', hi: 1.55, lit: .35, at: [-12, 8, 10], disc: '#ffe0a0', dy: 9 },
  { top: '#3a2f6b', low: '#ee8160', sun: '#ff9d74', si: 1.35, hemi: '#9a7fc0', hi: 1.25, lit: .95, at: [11, 7, 9], disc: '#ff9a52', dy: 7 },
  { top: '#62bcd6', low: '#e6f2d2', sun: '#fff2d6', si: 2.6, hemi: '#e4f4f8', hi: 1.8, lit: 0, at: [-6, 14, 11], disc: '#ffd34d', dy: 20 },
  { top: '#c95f66', low: '#ffcf83', sun: '#ffb877', si: 2.3, hemi: '#ffd9c0', hi: 1.5, lit: .45, at: [10, 7, 10], disc: '#ffe08a', dy: 6 },
]
// where the camera looks at each stop: centre x, height, turn, tilt
export const VIEWS = [[-.2, 3.4, .16, .1], [-.5, 2.9, -.2, .16], [-.4, 2.8, .16, .2], [-.2, 2.9, .2, .15], [.2, 2.8, -.17, .13], [.3, 2.9, .2, .14], [-.1, 2.7, -.12, .13], [-.3, 2.5, .22, .2], [.2, 3, -.16, .12]]

export const W = { act: [], me: {}, stops: [], boxes: [] } // handles main.js animates

export async function buildLane(scene, onStep) {
  const T = {}, L = new THREE.TextureLoader(), names = ['hello', 'broke', 'juggle', 'fix-idle', 'fix-tired', 'fix-proud', 'study', 'study-proud', 'walk', 'point', 'proud', 'pen']
  let done = 0; const step = () => onStep(++done / (names.length + 9))
  await Promise.all([...names.map(n => L.loadAsync(`/art/${n}.webp`).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; T[n] = t; step() })), ...BOXES.map(b => paintLabel(b).then(c => { b.canvas = c; step() }))])
  W.tex = T
  const S = STOPS.map((_, i) => { const g = new THREE.Group(); g.position.x = X(i); scene.add(g); return g }), K = STOPS.map(() => new Kit()), LIT = STOPS.map(() => new Kit())
  const stand = (i, name, x, z, h, key) => { const im = T[name].image, c = cutout(T[name], h * im.width / im.height, h); c.position.set(x, 0, z); S[i].add(c); K[i].cyl(.8, .86, .07, C.trim2, x, .035, z - .1); W.me[key || name] = c; return c }
  const fullstop = (i, x, z, size = 1, y = 0) => { const f = makeStop(size); f.position.set(x, y, z); f.rotation.y = VIEWS[i][2] * 1.2; S[i].add(f); W.stops[i] = f; f.traverse(o => o.userData.act = 'stop' + i); W.act.push(f) }

  /* ground: pavement, road, tram lines, and the earth below */
  const g = new Kit(), x0 = -60, x1 = X(8) + 60, mid = (x0 + x1) / 2, len = x1 - x0
  g.box(len, .5, 12.2, C.kerb, mid, -.5, -4.2); g.box(len, .3, 5.6, C.road, mid, -.5, 4.7); g.box(len, .04, .16, C.trim2, mid, -.2, 1.98)
  for (const z of [3.95, 5.15]) g.box(len, .05, .1, C.trim, mid, -.2, z)
  for (const i of range(Math.floor(len / 1.1))) g.box(.5, .03, 2, '#554f5e', x0 + i * 1.1, -.2, 4.55)
  for (const i of range(Math.floor(len / 2.4))) g.box(.03, .02, 5.7, '#b5a486', x0 + i * 2.4, 0, -1)
  const cave = X(6) + .4, cw = 13 // the tunnel under the matchbox stall
  for (const [a, b] of [[x0, cave - cw / 2], [cave + cw / 2, x1]]) { g.box(b - a, 1.6, 2, '#8a5b41', (a + b) / 2, -2.1, 6.5); g.box(b - a, 2.4, 2, '#6b4334', (a + b) / 2, -4.5, 6.5); g.box(b - a, 8, 2, '#4a2f2c', (a + b) / 2, -12.5, 6.5) }
  g.box(cw, 6, 2, '#4a2f2c', cave, -12.5, 6.5); g.box(cw, .7, 2, '#8a5b41', cave, -1.2, 6.5)
  scene.add(g.mesh())

  /* houses along the lane; the start and the station stay open to the sky */
  const walls = ['ochre', 'rose', 'mint', 'chalk', 'sky'], rows = [[12, X(5) - 11], [X(5) + 13, X(8) - 11]]
  let n = 0; const r = rnd(77)
  for (const [a, b] of rows) { let x = a; while (x < b - 3) { let w = 5.6 + r() * 3; if (b - x - w < 4.5) w = b - x; const i = Math.max(0, Math.min(8, Math.round((x + w / 2) / GAP))); house(shift(K[i], X(i)), shift(LIT[i], X(i)), x, w, 7.6 + Math.floor(r() * 3) * 1.55, walls[n++ % 5], n * 97 + 5); x += w + .02 } }

  /* wires and lamp posts */
  const wire = new Kit()
  for (const x of [19.8, 32.8, 45.8, 58.8, 71.8, 84.8, 97.8, 110.8, 149.8, 162.8, 175.8, 188.8]) { // spaced to stand clear of every shopfront
    wire.cyl(.07, .1, 6.6, C.iron, x, 3.3, -1.0).box(.9, .06, .06, C.iron, x + .4, 6.3, -1).ball(.2, '#fff0b0', x + .85, 6.18, -1, 1, .8, 1, 10)
    if (x !== 110.8 && x !== 188.8) for (const k of [0, 1, 2]) for (const s of range(8)) { const f = u => [x + u * 13, 6.55 - k * .22 - Math.sin(u * Math.PI) * (.55 + k * .12), -1 - k * .1]; wire.beam(f(s / 8), f((s + 1) / 8), .025, C.iron) }
  }
  scene.add(wire.mesh())

  /* 0. Comma Lane: river, Howrah Bridge, his name */
  const far = new Kit(), B = '#8fc3bb', top = u => u < .27 ? 2 + 13 * Math.pow(u / .27, 1.6) : u > .73 ? 2 + 13 * Math.pow((1 - u) / .27, 1.6) : 5 + 10 * Math.pow(Math.abs(u - .5) / .23, 1.7)
  for (const z of [-40, -45]) for (const i of range(36)) { const a = i / 36, b = (i + 1) / 36, p = u => [-38 + u * 78, 3 + top(u), z], q = u => [-38 + u * 78, 3, z]; far.beam(p(a), p(b), .55, B).beam(q(a), p(a), .24, B).beam(i % 2 ? q(a) : p(a), i % 2 ? p(b) : q(b), .2, B) }
  far.box(110, .7, 6.5, B, 0, 2.6, -42.5); for (const u of [.27, .73]) far.box(2.2, 17, 7, B, -38 + u * 78, -1, -42.5)
  far.box(150, .3, 60, '#5aa9ab', 0, -1.6, -40); for (const i of range(26)) far.box(3 + r() * 5, .04, .22, '#a9dcd2', -45 + r() * 90, -1.29, -14 - r() * 34)
  for (const [x, z] of [[-9, -16], [2, -21]]) far.shape([[0, 0], [5, 0], [6.4, 1.3], [5, .9], [.4, .9], [-1.2, 1.5]], 1.2, C.iron, x, -1.3, z).box(2, .9, 1, C.wood, x + 2.4, -.4, z + .6).beam([x + 2.4, 0, z + .5], [x + 2.4, 4.4, z + .5], .1, C.wood2).shape([[0, 0], [2.6, .5], [0, 3.4]], .05, C.cream, x + 2.5, .8, z + .5)
  scene.add(far.mesh(Kit.paper, false))
  const name = letters(['Rounak', 'Neogy'], 305, C.red, C.ink), nm = cutout(name.map, 6.9, 6.9 / name.ratio, 14, .045); nm.position.set(-1.7, 2.1, -1.4); S[0].add(nm); W.name = nm
  for (const x of [-4.2, -1.7, .8]) K[0].box(.18, 3, .18, C.iron, x, 0, -2.3).beam([x, 0, -3.6], [x, 2.8, -2.3], .12, C.iron)
  stand(0, 'hello', 2.75, .3, 4.5)
  S[0].add(board(2.5, 1.1, .1, sign(640, 284, '#1f4f9e', C.cream, [['কমা লেন', GA, 104, C.cream, .33], ['Comma Lane', SH, 92, C.cream, .7]]), -1.7, .95, -2.05, C.cream))
  const cab = new Kit().shape([[-2, .32], [-2, .95], [-1.75, 1.12], [-1.15, 1.2], [-.72, 1.78], [.52, 1.78], [1.05, 1.2], [1.8, 1.08], [2, .85], [2, .32]], 1.6, C.yellow, 0, 0, -.8).box(4.02, .13, 1.64, C.blue, 0, .74, 0).box(.7, .22, .36, C.cream, -.1, 1.78, 0)
  for (const s of [-1, 1]) { cab.shape([[-1.0, 1.2], [-.66, 1.66], [-.12, 1.66], [-.12, 1.2]], .04, '#bfe0e2', 0, 0, s * .81 - .02).shape([[0, 1.2], [0, 1.66], [.46, 1.66], [.86, 1.2]], .04, '#bfe0e2', 0, 0, s * .81 - .02); for (const x of [-1.2, 1.2]) cab.cyl(.36, .36, .2, C.iron, x, .36, s * .74, Math.PI / 2, 0, 0, 18).cyl(.17, .17, .22, C.trim, x, .36, s * .74, Math.PI / 2) }
  W.cab = cab.mesh(); W.cab.position.set(9.2, -.2, 2.95); S[0].add(W.cab)

  /* 1. First Draft: a College Street bookstall */
  shop(K[1], -1.7, 6.2, 4.4, C.shutter, sign(1240, 270, C.ink, C.yellow, [['নতুন ও পুরনো বই', GA, 66, C.cream, .26], ['First Draft', SH, 138, C.yellow, .64, C.red]]), S[1])
  const cols = [C.red, C.blue, C.yellow, C.shutter, C.cream, C.purple, C.orange, C.teal, C.rose]
  for (const y of [1.25, 2.15, 3.02]) { K[1].box(6, .08, .9, C.wood2, -1.7, y - .08, -3.4); let x = -4.55; while (x < 1.05) { const w = .1 + r() * .14, h = .48 + r() * .26; K[1].box(w, h, .6, cols[Math.floor(r() * 9)], x + w / 2, y, -3.35, 0, 0, r() > .88 ? .14 : 0); x += w + .015 } }
  K[1].box(5.9, .8, 1.1, C.wood, -1.7, 0, -1.1)
  for (const i of range(9)) { let y = .8; const x = -4.3 + i * .65; for (const _ of range(2 + Math.floor(r() * 6))) { const h = .1 + r() * .1; K[1].box(.56 - r() * .12, h, .7, cols[Math.floor(r() * 9)], x, y, -1.05, 0, r() * .3 - .15); y += h } }
  for (const [x, z, q] of [[2.0, -1.4, 13], [5.1, -.6, 17], [5.75, -.1, 8]]) { let y = 0; for (const _ of range(q)) { const h = .12 + r() * .12; K[1].box(.95 - r() * .2, h, .72, cols[Math.floor(r() * 9)], x, y, z, 0, r() * .5 - .25); y += h } }
  stand(1, 'broke', 3.55, .3, 4.3); fullstop(1, 1.55, 1.1)

  /* 3. The Map Room: a model office with a path finder in it */
  shop(K[2], -1.6, 6.6, 4.7, C.purple2, sign(1240, 270, C.shutter2, C.yellow, [['মানচিত্র ঘর', GA, 70, C.cream, .26], ['The Map Room', SH, 128, C.yellow, .64, C.ink]]), S[2])
  for (const [x, yy, w, h, c] of [[-3.7, 2.5, 1.5, 1.05, C.cream], [-1.9, 2.75, 1.3, .9, '#cfe3d2'], [.1, 2.45, 1.6, 1.1, C.cream]]) { K[2].box(w, h, .05, c, x, yy, -3.76); for (const j of range(4)) K[2].box(w * (.3 + r() * .5), .035, .02, [C.blue, C.red, C.shutter][j % 3], x + (r() - .5) * .3, yy + .16 + j * h * .2, -3.72); K[2].ball(.05, C.red, x + w * .2, yy + h * .55, -3.7) }
  const model = W.model = new THREE.Group(), mk = new Kit(), cell = .425, cx = c => (c - 6) * cell, cz = q => (q - 4) * cell
  mk.box(6, .16, 4.3, C.wood, 0, -.2, 0).box(5.75, .06, 4.05, '#e9dcbc', 0, -.04, 0)
  PLAN.forEach((row, q) => [...row].forEach((ch, c) => { if (ch === '#') mk.box(cell * 1.01, .3, cell * 1.01, q === 0 || q === 8 || c === 0 || c === 12 ? C.teal : C.cream, cx(c), .02, cz(q)); if (ch === 'D') mk.box(.3, .13, .2, C.wood2, cx(c), .02, cz(q)).box(.13, .1, .02, C.ink, cx(c), .15, cz(q)) }))
  model.add(mk.mesh())
  W.tiles = range(40).map(() => { const m = new THREE.Mesh(Kit.B, new THREE.MeshLambertMaterial({ color: C.yellow, emissive: '#7a5200' })); m.scale.set(.3, .05, .3); m.visible = false; m.receiveShadow = true; model.add(m); return m })
  W.walker = new Kit().at(new THREE.ConeGeometry(.12, .34, 14), C.red, 0, .2, 0).ball(.1, '#e2ab84', 0, .43, 0, 1, 1, 1, 12).mesh(); W.walker.position.set(cx(5), .02, cz(8)); model.add(W.walker)
  W.flag = new Kit().box(.03, .62, .03, C.iron, 0, 0, 0).shape([[0, 0], [.3, .1], [0, .2]], .02, C.red, .015, .4, 0).mesh(); W.flag.visible = false; model.add(W.flag); model.at = (c, q) => [cx(c), cz(q)]
  model.position.set(-1.6, 1.62, -.55); model.rotation.x = .72; S[2].add(model); model.traverse(o => o.userData.act = 'model'); W.act.push(model)
  for (const x of [-4.1, .9]) K[2].box(.2, 1.1, .2, C.wood2, x, 0, .55).box(.2, 2.3, .2, C.wood2, x, 0, -1.9)
  stand(2, 'juggle', 3.6, .3, 4.3); fullstop(2, 2.0, 1.5)

  /* 3. The Sixty-Second Shop */
  shop(K[3], -1.7, 6.2, 4.75, C.teal, sign(1240, 270, C.red2, C.yellow, [['ঘড়ি সারাই', GA, 66, C.cream, .26], ['The Sixty-Second Shop', SH, 112, C.yellow, .64, C.ink]]), S[3])
  const dial = tex(512, 512, g => { g.fillStyle = C.cream; g.fillRect(0, 0, 512, 512); g.translate(256, 256); g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '62px ' + SH; for (const i of range(12)) { const a = i * Math.PI / 6; g.fillText(i ? i * 5 : 60, Math.sin(a) * 180, -Math.cos(a) * 180) } for (const i of range(60)) { g.save(); g.rotate(i * Math.PI / 30); g.fillRect(-2, -248, 4, i % 5 ? 10 : 20); g.restore() } })
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.32, 48), new THREE.MeshLambertMaterial({ map: dial })); face.position.set(-2.6, 2.35, -1.62); S[3].add(face)
  K[3].at(new THREE.TorusGeometry(1.38, .15, 12, 48), C.yellow, -2.6, 2.35, -1.68).cyl(1.36, 1.36, .4, C.yellow2, -2.6, 2.35, -1.9, Math.PI / 2, 0, 0, 40)
  const hand = (l, w, c, z) => { const h = new THREE.Group(); h.add(new Kit().box(w, l, .04, c, 0, -.15, 0).ball(w * .9, c, 0, 0, 0, 1, 1, .5).mesh()); h.position.set(-2.6, 2.35, z); S[3].add(h); return h }
  W.hands = [hand(1.15, .07, C.red, -1.48), hand(.8, .12, C.ink, -1.54)]
  K[3].box(5.9, .95, .9, C.wood, -1.7, 0, -1.2)
  for (const [x, y, s, c] of [[-.6, 3.35, .36, C.red], [.35, 3.0, .46, C.shutter], [-.45, 2.35, .3, C.yellow], [.55, 2.0, .28, C.blue]]) { K[3].cyl(s, s, .16, c, x, y, -3.7, Math.PI / 2, 0, 0, 24).cyl(s * .82, s * .82, .18, C.cream, x, y, -3.68, Math.PI / 2, 0, 0, 24).box(.035, s * .6, .03, C.ink, x, y, -3.57, 0, 0, .5).box(.045, s * .42, .03, C.ink, x, y, -3.57, 0, 0, -1.2) }
  for (const [x, s] of [[-.2, .3], [.55, .22], [.95, .26]]) K[3].cyl(s, s, .3, C.yellow2, x, .95 + s, -1.15, Math.PI / 2, 0, 0, 20).cyl(s * .8, s * .8, .32, C.cream, x, .95 + s, -1.15, Math.PI / 2, 0, 0, 20)
  stand(3, 'fix-idle', 3.4, .3, 4.4, 'fix'); fullstop(3, 1.5, 1.1)

  /* 4. The Longest Sentence: a lamp, a hoodie, a very large Full Stop */
  stand(4, 'study', -1.3, .1, 4)
  K[4].box(4.6, .16, 1.5, C.wood, -1.3, 0, -1.3); for (const [x, q] of [[-4.6, 34], [-3.75, 22]]) { let y = 0; for (const i of range(q)) { K[4].box(.8, .055, .6, i % 5 ? '#fbf3df' : '#e7cf9b', x + r() * .1, y, -.2 + r() * .1, 0, r() * .4 - .2); y += .058 } }
  K[4].cyl(.35, .4, .1, C.shutter, -4.3, 2.04, -.2).beam([-4.3, 2.08, -.2], [-4.75, 2.9, -.2], .07, C.yellow2).beam([-4.75, 2.9, -.2], [-4.05, 3.55, -.1], .07, C.yellow2).at(new THREE.ConeGeometry(.42, .5, 20, 1, true), C.shutter, -3.9, 3.42, 0, 0, 0, .55)
  LIT[4].ball(.16, '#fff', -3.82, 3.3, 0)
  S[4].add(board(3.1, 1.9, .08, sign(620, 380, C.cream, C.red, [['Result', SH, 60, C.ink, .22], ['AIR 268', SH, 142, C.red, .52], ['GATE CSE 2025', BA, 52, C.ink, .8]]), 3.5, 3.45, -2.6, C.trim2)); for (const x of [2.3, 4.7]) K[4].box(.1, 3.6, .1, C.iron, x, 0, -2.7)
  for (const i of range(9)) { // nine months of calendar pages, pegged along the wall
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.52, .62), new THREE.MeshLambertMaterial({ map: tex(104, 124, g => { g.fillStyle = C.cream; g.fillRect(0, 0, 104, 124); g.fillStyle = C.red; g.fillRect(0, 0, 104, 34); g.fillStyle = C.ink; g.font = '56px ' + SH; g.textAlign = 'center'; g.fillText(i + 1, 50, 98) }) }))
    m.position.set(-4.4 + i * .66, 4.75 + Math.sin(i * 2) * .07, -2.75); m.rotation.z = Math.sin(i * 3) * .09; S[4].add(m)
  }
  fullstop(4, 2.4, .8, 1.75)

  /* 5. Platform 9.43 */
  K[5].box(24, .5, 5.2, C.trim2, .5, 0, -2.2).box(24, .1, .5, C.yellow, .5, .5, -.05).box(24, .1, .4, C.cream, .5, .5, -4.6)
  S[5].add(board(5.4, 2.35, .16, sign(1080, 470, '#ffd21f', '#17131f', [['খড়গপুর     खड़गपुर', BA, 92, '#17131f', .25], ['KHARAGPUR', '700 ' + BA, 150, '#17131f', .54], ['CGPA 9.43 above sea level', BA, 48, '#17131f', .82]]), -1.8, 2.7, -2.3))
  for (const x of [-3.9, .3]) K[5].box(.2, 2.8, .2, '#17131f', x, .5, -2.4)
  S[5].add(board(1.7, 1.15, .12, sign(400, 270, C.blue, C.cream, [['Platform', BA, 54, C.cream, .28], ['9.43', SH, 122, C.yellow, .64]]), -5.2, 3.8, -.9)); K[5].cyl(.06, .06, 4.4, C.iron, -5.2, 2.6, -1)
  let y = .5; for (const [w, h, d, c] of [[1.7, .62, .8, '#33424f'], [1.6, .55, .76, '#a5432e'], [1.45, .5, .72, '#6b4129'], [1.35, .46, .7, '#b0612f'], [1.05, .4, .62, '#4a2f2c'], [1.15, .36, .6, '#4e6a80']]) { const t = r() * .2 - .1; K[5].box(w, h, d, c, 5.3, y, -1, 0, t).box(.34, .07, .06, C.yellow2, 5.3, y + h * .6, -1 + d / 2 + .03, 0, t).box(.09, h + .01, d + .02, C.wood2, 5.3 - w * .3, y, -1, 0, t).box(.09, h + .01, d + .02, C.wood2, 5.3 + w * .3, y, -1, 0, t); y += h }
  const w9 = stand(5, 'walk', 2.75, -.7, 4.3); w9.position.y = .5; fullstop(5, .9, -.7, 1, .5)
  const tr = new Kit(), trl = new Kit()
  for (const c of range(3)) { const x = c * 14.4; tr.box(14, 3, 2.6, C.blue, x, .8, 0).box(14.02, .5, 2.64, '#bcd6ea', x, 2.95, 0).cyl(1.32, 1.32, 14, '#9fb0bd', x, 3.65, 0, 0, 0, Math.PI / 2, 20).box(14.04, .1, 2.66, C.yellow, x, 1.75, 0); for (const i of range(9)) trl.box(.95, .85, .04, '#fff', x - 5.6 + i * 1.4, 2.05, 1.32); for (const i of [-5, -3.6, 3.6, 5]) tr.cyl(.45, .45, .2, C.iron, x + i, .45, 1.1, Math.PI / 2, 0, 0, 18) }
  W.train = new THREE.Group(); W.train.add(tr.mesh(), trl.mesh(Kit.window)); W.train.position.set(0, -.2, -6.6); S[5].add(W.train)
  const iit = new Kit(), I = '#efe6d2' // the main building, far behind the tracks
  iit.box(26, 9, 6, I, 2, 0, -30).box(5, 21, 5, I, -3, 0, -32).box(5.4, .8, 5.4, C.trim2, -3, 18.6, -32).box(26.4, .7, 6.4, C.trim2, 2, 9, -30).box(12, 2.6, 2, '#d98a68', 2, 0, -26.6); for (const i of range(13)) iit.box(.55, 5.4, .6, '#fffaf0', -9 + i * 1.85, 2.8, -26.8); for (const i of range(5)) iit.box(3.4, .8, .1, '#8a93a8', -3, 9.8 + i * 1.8, -29.5)
  for (const [x, z, s] of [[-13, -20, 1], [15, -22, 1.2], [19, -26, 1.1], [-17, -24, 1.3]]) { iit.cyl(.22 * s, .35 * s, 8 * s, C.wood, x, 4 * s, z); for (const i of range(7)) iit.at(new THREE.ConeGeometry(.34 * s, 4 * s, 3), C.leaf, x + Math.cos(i * .9) * 1.6 * s, 8 * s, z + Math.sin(i * .9) * 1.6 * s, Math.sin(i * .9) * 1.9, 0, -Math.cos(i * .9) * 1.9) }
  iit.box(70, .2, 34, '#86ab6d', 0, -.3, -24); S[5].add(iit.mesh(Kit.paper, false))

  /* 6. Small Fires: eight matchboxes you can open */
  shop(K[6], -1.15, 7, 4.6, C.red2, sign(1240, 270, C.ink, C.yellow, [['দেশলাই', GA, 72, C.cream, .26], ['Small Fires', SH, 138, C.yellow, .64, C.red]]), S[6])
  K[6].box(6.8, .6, 1.2, C.wood, -1.15, 0, -1.3); for (const yy of [.86, 2.1]) K[6].box(6.7, .1, .9, C.wood2, -1.15, yy, -2.1)
  BOXES.forEach((b, i) => {
    const map = new THREE.CanvasTexture(b.canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
    const strike = new THREE.MeshLambertMaterial({ color: '#4a2a26' }), side = new THREE.MeshLambertMaterial({ color: ART[b.art][0] }), lid = new THREE.Mesh(Kit.B, [side, side, strike, strike, new THREE.MeshLambertMaterial({ map, emissive: '#fff', emissiveMap: map, emissiveIntensity: .25 }), side]); lid.scale.set(1.44, .96, .36); lid.castShadow = true
    const dr = new Kit().box(1.38, .06, .3, C.cream, 0, -.45, 0).box(1.38, .06, .3, C.cream, 0, .39, 0).box(.06, .9, .3, C.cream, .67, -.45, 0).box(1.38, .9, .04, '#e9c98f', 0, -.45, -.13); for (const j of range(9)) dr.box(1.0, .055, .06, '#ecd3a0', .06, -.36 + j * .085, .04).ball(.06, C.red, .6, -.33 + j * .085, .04, 1, .8, .8, 8)
    const o = new THREE.Group(); o.drawer = dr.mesh(); o.add(lid, o.drawer); o.position.set(-3.62 + (i % 4) * 1.645, i < 4 ? 2.7 : 1.46, -1.75); o.rotation.x = -.05; o.home = o.position.clone(); o.traverse(m => m.userData.act = 'box' + i); S[6].add(o); W.boxes.push(o); W.act.push(o)
  })
  const fl = W.flame = new THREE.Group(); const stick = new Kit().box(.07, 1.1, .07, '#ecd3a0', 0, -1.2, 0).ball(.08, C.iron, 0, -.08, 0).mesh(); const drop = (r, h, c, z) => { const s = new THREE.Shape(); s.moveTo(0, h); s.bezierCurveTo(r * .5, h * .6, r, h * .45, r, h * .2); s.bezierCurveTo(r, -h * .1, -r, -h * .1, -r, h * .2); s.bezierCurveTo(-r, h * .45, -r * .3, h * .6, 0, h); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 12), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.z = z; return m }
  W.fire = new THREE.Group(); W.fire.add(drop(.24, .85, '#f0701e', 0), drop(.16, .58, '#ffc33d', .02), drop(.08, .3, '#fff6d0', .04)); fl.add(stick, W.fire); fl.visible = false; S[6].add(fl)
  stand(6, 'point', 3.7, .2, 4.3); fullstop(6, 2.3, 1.25)
  W.hole = new THREE.Group(); W.hole.add(new Kit().cyl(.72, .72, .03, '#0e0b14', 0, 0, 0, 0, 0, 0, 30).mesh()); W.lid = new Kit().cyl(.7, .7, .09, '#8d8798', 0, .03, 0, 0, 0, 0, 30); for (const i of range(5)) W.lid.box(.1, .03, 1, '#6f697b', -.4 + i * .2, .075, 0); W.lid = W.lid.mesh(); W.hole.add(W.lid); W.hole.position.set(3.7, -.18, 2.95); W.hole.traverse(o => o.userData.act = 'hole'); S[6].add(W.hole); W.act.push(W.hole)
  // under the road
  const u = new Kit(), wall = '#7a3f45'; u.box(cw, 4.8, .2, '#4b2733', .4, -6, 5.4); for (const a of range(12)) for (const b of range(13)) u.box(.96, .32, .1, r() > .8 ? '#8d4b4b' : wall, .4 - cw / 2 + .5 + b * 1.02 - (a % 2) * .4, -5.98 + a * .4, 5.5)
  u.box(cw, .25, 2, C.wood2, .4, -6.2, 6.5).box(cw, .1, .5, C.yellow2, .4, -4.75, 6.6); for (const x of [-5, -1.4, 2.2, 5.8]) u.box(.16, 1.3, .3, C.iron, x, -5.95, 6.6); S[6].add(u.mesh())
  W.gears = [[-3.9, -2.85, 1.05, 12, C.yellow2], [-2.15, -2.35, .66, 8, C.red], [3.2, -2.75, 1.15, 14, C.teal], [4.95, -2.35, .6, 8, C.orange]].map(([x, y, rad, t, c], i) => { const k = new Kit().cyl(rad, rad, .3, c, 0, 0, 0, Math.PI / 2, 0, 0, 28).cyl(rad * .3, rad * .3, .4, C.iron, 0, 0, 0, Math.PI / 2); for (const j of range(t)) { const a = j / t * 2 * Math.PI; k.box(.2, .3, .28, c, Math.cos(a) * rad, Math.sin(a) * rad - .15, 0, 0, 0, a + Math.PI / 2) } for (const j of range(5)) { const a = j / 5 * 2 * Math.PI; k.cyl(rad * .15, rad * .15, .33, C.iron, Math.cos(a) * rad * .62, Math.sin(a) * rad * .62, 0, Math.PI / 2) } const m = k.mesh(); m.position.set(x, y, 5.95); m.dir = (i % 2 ? -1 : 1) / rad; S[6].add(m); return m })
  W.mail = range(5).map(i => { const b = makeBird(); b.scale.setScalar(1.15); const e = new Kit().box(.62, .42, .05, C.cream, .85, .42, 0, 0, 0, .1).beam([.58, .8, .04], [.86, .62, .04], .03, C.red).beam([1.1, .86, .04], [.86, .62, .04], .03, C.red).mesh(); b.add(e); b.position.set(i * 2.6, -4.65, 6.7); S[6].add(b); return b })
  W.under = new THREE.PointLight('#ffbf6b', 0, 16, 1.4); W.under.position.set(.4, -2.6, 8.6); S[6].add(W.under)

  /* 7. The Promise Office: parcels, a belt and two robots */
  shop(K[7], -1.4, 7.6, 4.5, C.blue, sign(1240, 270, C.red2, C.yellow, [['পার্সেল', GA, 72, C.cream, .26], ['The Promise Office', SH, 124, C.yellow, .64, C.ink]]), S[7])
  K[7].box(9.4, .22, 1.25, C.iron, -1.2, .95, .55); for (const x of [-5.4, -2.6, .2, 3]) K[7].box(.18, .95, 1, C.trim2, x, 0, .55); for (const i of range(22)) K[7].cyl(.09, .09, 1.3, C.trim2, -5.7 + i * .43, 1.2, .55, Math.PI / 2)
  for (const [x, yy, s] of [[-4.5, 0, 1], [-3.5, 0, .8], [-4.1, 1, .85], [1.4, 0, .9], [1.3, .9, .7], [-2.6, 0, .7]]) K[7].box(s, s, s, '#c99455', x, yy, -3.1, 0, r() - .5).box(s * .16, s + .01, s + .02, '#f0d9a8', x, yy, -3.1)
  W.parcels = range(6).map(i => { const s = .55 + r() * .3, m = new Kit().box(s * 1.2, s, s, ['#c99455', '#b9803f', '#d8a866'][i % 3], 0, 0, 0).box(.13, s + .01, s + .02, [C.red, C.cream, C.blue][i % 3], 0, 0, 0).mesh(); m.position.set(i * 1.6, 1.29, .55); S[7].add(m); return m })
  W.robots = [[-3.3, C.teal], [-.1, C.orange]].map(([x, c]) => { const b = makeRobot(c); b.position.set(x, 0, -.75); b.scale.setScalar(1.1); S[7].add(b); return b })
  S[7].add(board(1.75, .84, .1, sign(480, 230, '#1a1522', C.trim2, [['Arriving', BA, 50, C.cream, .28], ['Thursday', SH, 88, C.yellow, .63]]), -1.72, 2.5, -1.1)); K[7].box(.04, 1.4, .04, C.iron, -2.4, 3.3, -1.1).box(.04, 1.4, .04, C.iron, -1.05, 3.3, -1.1)
  stand(7, 'proud', 4.4, .1, 4.4); fullstop(7, 2.75, 1.55)

  /* 8. The Next Word */
  const and = letters(['and'], 420, C.yellow, C.red2), an = cutout(and.map, 7.4, 7.4 / and.ratio, 16, .05); an.position.set(-2.2, .6, -2); S[8].add(an)
  W.cursor = new Kit().box(.34, 2.7, .5, C.red, 0, 0, 0).mesh(); W.cursor.position.set(1.15, 1.3, -2); S[8].add(W.cursor); K[8].box(7.6, .7, 1.5, C.shutter, -1.9, 0, -2.3).box(7.8, .12, 1.7, C.yellow, -1.9, .7, -2.3)
  stand(8, 'pen', 2.5, .2, 4.5)
  K[8].cyl(.72, .72, 2.5, C.red, 4.7, 1.55, -.2, 0, 0, 0, 26).cyl(.8, .8, .3, C.iron, 4.7, .15, -.2, 0, 0, 0, 26).cyl(.82, .82, .16, C.red2, 4.7, 2.8, -.2, 0, 0, 0, 26).at(new THREE.SphereGeometry(.74, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), C.red, 4.7, 2.86, -.2, 0, 0, 0, 1, .55, 1).box(.8, .13, .1, C.iron, 4.7, 2.35, .5)
  S[8].add(board(.85, .85, .06, sign(200, 200, C.cream, C.red2, [['ডাক', GA, 84, C.ink, .5]]), 4.7, 1.2, .5, C.cream))
  const hill = new Kit(); for (const i of range(9)) hill.ball(9, ['#c4785e', '#a9605a', '#8d5260'][i % 3], -34 + i * 9, -4.5, -26 - (i % 3) * 7, 1.6, .8, .5); hill.box(120, .3, 50, '#c98f62', 10, -.4, -30); S[8].add(hill.mesh(Kit.paper, false))
  for (const [x, z] of [[-8.5, -7], [9, -9]]) { K[8].cyl(.16, .26, 6.4, C.wood, x, 3.2, z); for (const i of range(7)) K[8].at(new THREE.ConeGeometry(.27, 3.2, 3), C.leaf, x + Math.cos(i * .9) * 1.3, 6.5, z + Math.sin(i * .9) * 1.3, Math.sin(i * .9) * 1.9, 0, -Math.cos(i * .9) * 1.9) }
  W.kites = [[0, 1, 9.4, -9, C.red], [0, 8.2, 8.2, -7, C.yellow], [8, -4.5, 8.6, -7, C.blue], [8, 4.4, 9.6, -9, C.red], [8, 7.6, 7.4, -6, C.cream]].map(([i, x, yy, z, c]) => { const k = new Kit().shape([[0, .9], [.75, 0], [0, -.95], [-.75, 0]], .03, c, 0, 0, 0).beam([0, -.95, 0], [.3, -2.6, .1], .03, C.ink).box(.22, .1, .03, C.ink, .1, -1.5, .05).box(.22, .1, .03, C.ink, .22, -2.1, .08).mesh(Kit.paper, false); k.position.set(x, yy, z); k.base = k.position.clone(); S[i].add(k); return k })

  K.forEach((k, i) => k.p.length && S[i].add(k.mesh())); LIT.forEach((k, i) => k.p.length && S[i].add(k.mesh(Kit.window, false)))

  /* the tram and its conductor */
  const t = new Kit(), tw = new Kit(), tram = W.tram = new THREE.Group()
  t.box(5, .78, 1.35, C.blue, 0, .38, 0).box(5.02, .1, 1.38, C.yellow, 0, 1.12, 0).box(5, .86, 1.3, C.cream, 0, 1.2, 0).box(5.3, .14, 1.55, C.trim2, 0, 2.04, 0).box(4.2, .22, .9, C.cream, 0, 2.16, 0).box(4.6, .18, 1, C.iron, 0, .2, 0).box(.9, .1, .5, C.iron, -.4, 2.36, 0).beam([-.5, 2.4, 0], [-1.7, 3.5, 0], .05, C.iron).box(.05, .05, .7, C.iron, -1.7, 3.47, 0)
  for (const s of [-1, 1]) for (const i of range(7)) tw.box(.5, .58, .03, '#fff', -1.98 + i * .66, 1.32, s * .66); tw.box(.03, .6, .9, '#fff', 2.51, 1.3, 0)
  for (const [i, c, h] of [[1, '#8a5a3c', C.red], [3, '#a06a48', C.shutter], [5, '#7a4d34', C.yellow]]) t.ball(.13, c, -1.98 + i * .66, 1.56, .68, 1, 1.1, .3).box(.3, .14, .03, h, -1.98 + i * .66, 1.32, .69)
  tram.add(t.mesh(), tw.mesh(W.tramGlass = new THREE.MeshBasicMaterial({ color: '#bfe0e2' }), false)); const plate = board(1.7, .46, .06, sign(480, 130, C.yellow, C.ink, [['Route 268', SH, 72, C.ink, .52]]), 0, .52, .7, C.yellow2); tram.add(plate)
  W.wheels = [-1.7, -1.05, 1.05, 1.7].map(x => { const m = new Kit().cyl(.27, .27, 1.25, C.iron, 0, 0, 0, Math.PI / 2, 0, 0, 16).cyl(.13, .13, 1.32, C.trim2, 0, 0, 0, Math.PI / 2).box(.34, .06, 1.3, C.trim2, 0, -.03, 0).mesh(); m.position.set(x, .27, 0); tram.add(m); return m })
  const beam = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), Kit.lamp); beam.position.set(2.55, .8, 0); tram.add(beam); tram.scale.setScalar(.64); tram.position.set(0, -.16, 4.55); scene.add(tram)
  W.bird = makeBird(); W.bird.scale.setScalar(.82); W.bird.traverse(o => o.userData.act = 'bird'); W.act.push(W.bird); scene.add(W.bird)

  /* sky furniture */
  W.disc = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshBasicMaterial({ fog: false })); W.halo = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48), new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: .18 })); W.halo.position.z = -.5; W.disc.add(W.halo); scene.add(W.disc)
  const sp = []; for (const _ of range(260)) sp.push((r() - .5) * 190, r() * 62 + 3, -76); W.stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)), new THREE.PointsMaterial({ color: '#ffe9ae', size: 3, sizeAttenuation: false, transparent: true, fog: false })); scene.add(W.stars)
  W.clouds = range(9).map(i => { const k = new Kit(); for (const [x, y, s] of [[0, 0, 1.6], [1.8, .3, 2.1], [3.9, 0, 1.7], [5.3, -.2, 1.1]]) k.ball(s, '#fffaf0', x, y, 0, 1.15, .72, .35, 14); const m = k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#777', fog: false }), false); m.position.set(-24 + i * 27, 13 + (i % 3) * 3.4, -34 - (i % 2) * 12); scene.add(m); return m })
  W.confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 90); W.confetti.bits = range(90).map(i => { W.confetti.setColorAt(i, new THREE.Color([C.red, C.yellow, C.cream, C.purple, C.teal][i % 5])); return { p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), a: 0 } }); W.confetti.frustumCulled = false; scene.add(W.confetti)
  step()
}
// lets the house builder work in world x while its shapes land in a stop's own group
function shift(k, dx) { return new Proxy(k, { get: (t, p) => typeof t[p] === 'function' && ['box', 'cyl', 'ball', 'shape'].includes(p) ? (...a) => { const i = { box: 4, cyl: 4, ball: 2, shape: 3 }[p]; a[i] -= dx; t[p](...a); return shift(t, dx) } : t[p] }) }

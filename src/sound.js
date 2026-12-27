// Every sound on the lane is synthesised here, so there are no audio files to load or license.
// play(name) fires a one-off sound; scene({ stop, speed, ... }) keeps the background in step with the ride.
const rand = (a, b) => a + Math.random() * (b - a)

export function makeSound(ctx = new (window.AudioContext || window.webkitAudioContext)()) {
  const out = ctx.createGain(), squash = ctx.createDynamicsCompressor()
  out.gain.value = 0; squash.threshold.value = -16; squash.ratio.value = 5; out.connect(squash).connect(ctx.destination)

  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const brown = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate); { const d = brown.getChannelData(0); let y = 0; for (let i = 0; i < d.length; i++) { y = (y + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = y * 3.2 } const f = ctx.sampleRate / 4; for (let i = 0; i < f; i++) d[d.length - 1 - i] = d[d.length - 1 - i] * (i / f) + d[f - i | 0] * (1 - i / f) }

  /* small instruments */
  function tone(f, t, len, vol, { type = 'sine', to = f, attack = .005, dest = out } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(dest); o.start(t); o.stop(t + len + .05)
  }
  function hiss(t, len, vol, { type = 'bandpass', f = 2000, to = f, q = 1, attack = .005 } = {}) {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, rand(0, 2)); s.stop(t + len + .05)
  }
  const bell = (f, t, vol, len = 1.6) => [[1, 1], [2.01, .55], [2.76, .4], [5.4, .22]].forEach(([m, v]) => tone(f * m, t, len / Math.sqrt(m), vol * v))
  const pluck = (f, t, vol, len = .7) => { tone(f, t, len, vol, { type: 'triangle' }); tone(f * 2, t, len * .5, vol * .35); hiss(t, .03, vol * .3, { f: f * 5 }) }

  const PLAY = {
    tram(t) { bell(1180, t, .1, 1.1); bell(1180, t + .24, .1, 1.5) },
    chirp(t) { const f = rand(2700, 3300); for (let i = 0; i < 2 + Math.random() * 2; i++) tone(f * rand(.95, 1.1), t + i * .1, .075, .045, { to: f * rand(1.2, 1.5) }) },
    comma(t) { tone(190, t, .28, .16, { to: 620, type: 'triangle' });[392, 494, 587, 784].forEach((f, i) => pluck(f, t + .16 + i * .075, .09)) },
    finale(t) { [392, 494, 587, 784, 740, 587, 659, 784, 988, 1175].forEach((f, i) => pluck(f, t + i * .15, .11, 1.1)); bell(784, t + 1.65, .06, 2.4) },
    match(t) { hiss(t, .16, .2, { f: 3200, to: 5200, q: .7 }); hiss(t + .13, .75, .16, { f: 1500, to: 500, q: .5, attack: .06 }) },
    puff(t) { hiss(t, .38, .13, { f: 900, to: 260, q: .6, attack: .05 }) },
    slide(t) { hiss(t, .2, .1, { f: 750, to: 1500, q: 1.4, attack: .05 }); tone(150, t + .19, .07, .11, { type: 'triangle', to: 90 }) },
    paper(t) { hiss(t, .13, .07, { f: 2600, to: 4200, q: .8, attack: .03 }); hiss(t + .1, .16, .05, { f: 3600, to: 2200, q: .8, attack: .03 }) },
    step(t, i = 0) { pluck([392, 440, 494, 587, 659, 784, 880, 988][i % 8] * (i >= 8 ? 1.5 : 1), t, .055, .3) },
    found(t) { bell(1568, t, .07, 1); pluck(784, t, .08) },
    tick(t) { hiss(t, .028, .11, { f: 3400, q: 3 }); tone(1900, t, .02, .03) },
    ding(t) { bell(1320, t, .1, 1.7) },
    beep(t) { const f = [660, 880, 740, 990][Math.random() * 4 | 0]; tone(f, t, .08, .028, { type: 'square' }); tone(f * 1.25, t + .1, .08, .028, { type: 'square' }) },
    sleep(t) { tone(700, t, .5, .05, { type: 'square', to: 130 }) },
    station(t) { [659, 523, 587, 392].forEach((f, i) => bell(f, t + i * .42, .075, 1.6)) },
    lid(t) { hiss(t, .5, .14, { f: 420, to: 240, q: 4, attack: .08 }); bell(210, t + .45, .06, .8) },
    clack(t) { tone(130, t, .05, .1, { type: 'triangle', to: 70 }); hiss(t, .03, .07, { f: 1300, q: 2 }); tone(120, t + .11, .05, .08, { type: 'triangle', to: 65 }); hiss(t + .11, .03, .055, { f: 1200, q: 2 }) },
    cricket(t) { const f = rand(4100, 4500); for (let i = 0; i < 4; i++) tone(f, t + i * .055, .035, .022) },
    crackle(t) { hiss(t, rand(.01, .04), rand(.03, .1), { f: rand(1200, 4200), q: 2 }) },
  }

  /* beds that never stop, only fade */
  function bed(buf, type, f, q = .7) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { g: g.gain, f: b.frequency } }
  const river = bed(noise, 'lowpass', 520), street = bed(brown, 'lowpass', 380), wheels = bed(brown, 'bandpass', 150, .8), belt = bed(brown, 'bandpass', 95, 2), engine = bed(brown, 'bandpass', 70, 1.4)
  const ease = (p, v, s = .35) => p.setTargetAtTime(v, ctx.currentTime, s)

  let on = false, next = {}, run = 0, bellAt = -9
  const due = (k, a, b) => { const t = ctx.currentTime; if (next[k] === undefined) next[k] = t + rand(0, b); if (t < next[k]) return false; next[k] = t + rand(a, b); return true }
  const api = {
    ctx, out, get on() { return on },
    set(v) { on = v; if (v) ctx.resume(); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v ? 1.5 : 0, ctx.currentTime, .12) },
    play(name, arg) { if (on && ctx.state === 'running') PLAY[name](ctx.currentTime + .01, arg) },
    scene({ stop, u, speed, fire, robots, fast, below }) { // called every frame
      if (!on || ctx.state !== 'running') return
      const t = ctx.currentTime, near = i => Math.max(0, 1 - Math.abs(u - i) * 1.5), v = Math.min(1, Math.abs(speed) / 9)
      ease(river.g, near(0) * .05 + near(8) * .012); river.f.setTargetAtTime(480 + Math.sin(t * .7) * 170, t, .3)
      ease(street.g, below ? .01 : [.1, .2, .16, .18, .05, .12, .14, .17, .06][stop]); ease(wheels.g, below ? 0 : v * .75, .15); wheels.f.setTargetAtTime(110 + v * 130, t, .2)
      ease(belt.g, near(7) * (robots ? .8 : .22)); ease(engine.g, below ? 1.3 : 0)
      run += Math.abs(speed) / 60; if (run > 4.6 && v > .12) { run = 0; api.play('clack') }
      if (v > .3 && t - bellAt > 7) { bellAt = t; api.play('tram') }
      if ([0, 1, 5, 8].includes(stop) && !below && due('bird', 3, 8)) api.play('chirp')
      if (stop === 4 && due('cricket', .35, .9)) api.play('cricket')
      if (stop === 3 && due('tick', fast ? .1 : 1, fast ? .1 : 1)) api.play('tick')
      if (fire && due('crackle', .04, .24)) api.play('crackle')
      if (stop === 7 && robots && due('beep', .5, 1.5)) api.play('beep')
      if (below && due('chirp2', 1.2, 3)) api.play('chirp')
    },
  }
  return api
}

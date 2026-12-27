// Photographs every stop for the illustrated version of the site. Run "npm run stills" after changing how a scene looks.
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { open, wait } from './cdp.mjs'

const out = new URL('../public/stills/', import.meta.url); await mkdir(out, { recursive: true })
const site = await createServer({ server: { port: 4199, strictPort: true }, logLevel: 'error' }); await site.listen()
const GRAB = `const g=document.querySelector('#gl'),c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');
await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const m=document.querySelector('#stage').style.background.match(/rgb\\([^)]+\\)|#[0-9a-f]{6}/g),l=x.createLinearGradient(0,0,0,740);l.addColorStop(.05,m[0]);l.addColorStop(1,m[1]);x.fillStyle=l;x.fillRect(0,0,1600,1000);x.drawImage(g,0,0,1600,1000);r()})));
return c.toDataURL('image/webp',.8).split(',')[1]`
// "w" leaves room for the card on the right, "m" keeps the scene in the middle for phones
await Promise.all([['w', ''], ['m', '?centre']].map(async ([kind, query]) => {
  const b = await open()
  try {
    await b.size(1600, 1000); await b.go('http://localhost:4199/' + query)
    for (let i = 0; !(await b.run('return !!window.lane')); i++) { if (i > 80) throw new Error('the lane never started: ' + b.logs.join('\n')); await wait(250) }
    const n = await b.run(`return document.querySelectorAll('.card').length`)
    const save = async name => { const d = Buffer.from(await b.run(GRAB), 'base64'); await writeFile(new URL(name, out), d); return d.length }
    for (let i = 0; i < n; i++) {
      await b.run(`scrollTo(0,${i}*document.querySelector('#stage').offsetHeight*1.35)`)
      for (let k = 0; !(await b.run(`return lane.shotReady&&lane.near===${i}`)); k++) { if (k > 60) throw new Error('stop ' + i + ' never settled'); await wait(150) }
      await wait(1300); const sizes = [await save(`${i}-${kind}.webp`)]
      if (i && i < n - 1) { await b.run(`lane.turn(${i})`); await wait(3600); sizes.push(await save(`${i}c-${kind}.webp`)) }
      console.log(kind, i, sizes.map(s => Math.round(s / 1024) + ' KB').join(', '))
    }
  } finally { await b.close() }
}))
site.close(); process.exit(0) // open sockets would otherwise keep us waiting

import { SHEET } from '../src/sheet.js'

const $ = s => document.querySelector(s)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const form = $('#form'), email = $('#email'), problem = $('#problem'), scene = $('#scene')

/* ---------- is it an email address? ---------- */
// Slips people make on a phone keyboard. We suggest, never block: some odd-looking domains are real.
const SLIPS = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmail.comm': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com' }
export function check(raw) { // '' when fine, otherwise what is wrong
  const v = raw.trim(), parts = v.split('@'), [name, host = ''] = parts
  if (!v) return 'Type your email address first.'
  if (/\s/.test(v)) return 'There is a space in that address. Emails never have one.'
  if (parts.length < 2) return 'That is missing an @ sign.'
  if (parts.length > 2) return 'That has more than one @ sign.'
  if (!name) return 'Add the part before the @ sign.'
  if (!host) return 'Add the part after the @ sign, like gmail.com.'
  if (!host.includes('.')) return `“${host}” looks cut short. Is there a .com or something like it at the end?`
  if (v.length > 254 || name.length > 64 || !/^[^\s@,;:<>()[\]\\"]+$/.test(name) || /^\.|\.$|\.\./.test(name) || !/^([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]*[\p{L}\p{N}]$/u.test(host)) return 'That does not look like an email address. Have another look?'
  return ''
}

function complain(text) {
  problem.textContent = text; email.setAttribute('aria-invalid', 'true'); email.focus()
  scene.classList.remove('worried'); void scene.offsetWidth; scene.classList.add('worried')
}
function calmDown() { problem.textContent = ''; email.removeAttribute('aria-invalid'); scene.classList.remove('worried') }

let agreed = '' // an unusual address the visitor has already told us is right
form.addEventListener('submit', e => {
  e.preventDefault()
  const v = email.value.trim(), wrong = check(v); if (wrong) return complain(wrong)
  const [name, host] = v.split('@'), better = SLIPS[host.toLowerCase()]
  if (better && agreed !== v) {
    complain('Did you mean '); const yes = document.createElement('button'); yes.type = 'button'; yes.textContent = `${name}@${better}`
    yes.onclick = () => { email.value = yes.textContent; calmDown(); open() }
    problem.append(yes, '? If yours was right, press Get the list again.'); agreed = v; return
  }
  calmDown(); open()
})

// the website in the bin watches you type
function look() { const n = Math.min(1, email.value.length / 26), typing = document.activeElement === email; $('#pupils').style.transform = typing ? `translate(${-11 + n * 22}px,9px)` : '' }
email.addEventListener('input', () => { if (email.hasAttribute('aria-invalid') && !check(email.value)) calmDown(); look() }); email.addEventListener('focus', look); email.addEventListener('blur', look)

/* ---------- talking to the script in Rounak's Google account ---------- */
// First through our own site (api/email.js), which adds the place and IP. If that fails, straight to Google, so the email is still saved.
async function ask(data, tries = 2) { // the script's answer, or null when Google cannot be reached
  for (let i = 0; i < tries; i++) {
    if (i) await new Promise(r => setTimeout(r, 1500))
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000)
    try { const r = await fetch(i ? SHEET : '/api/email', { method: 'POST', body: JSON.stringify(data), signal: stop.signal }); if (r.ok) return await r.json() } catch {} finally { clearTimeout(timer) } // no headers on purpose: Google's script links refuse requests that need a preflight
  }
  return null
}
if (SHEET) { $('#promise').hidden = false; $('#how').textContent = 'You typed “slop” under my reel, so it’s yours. Tell me your email and I’ll send you the link.' }

/* ---------- where they came from, and on what ---------- */
const REEL = new URLSearchParams(location.search).get('from') || '' // each reel gets its own link, such as /slop/?from=slop-reel
const PAGE = location.pathname.replace(/index\.html$/, '').replace(/\/*$/, '/')
async function device() { // such as "iPhone, iOS 18.5, Instagram"
  const ua = navigator.userAgent, is = r => ua.match(r)?.[1], dots = v => v?.replace(/_/g, '.')
  let what, system
  const more = await Promise.race([navigator.userAgentData?.getHighEntropyValues?.(['model', 'platformVersion']).catch(() => null), new Promise(r => setTimeout(r, 500))])
  if (/iPhone|iPod/.test(ua)) { what = 'iPhone'; system = 'iOS ' + (dots(is(/OS (\d+(?:_\d+)*)/)) || '') }
  else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) { what = 'iPad'; system = 'iPadOS' }
  else if (/Android/.test(ua)) { // Chrome hides the model and version in its user agent ("Android 10; K") but tells us when asked
    const model = more?.model || is(/Android[^;)]*; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/)
    what = (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet') + (model && !/^(K|wv|Mobile|Tablet|rv:.*)$/.test(model) ? ` (${model})` : ''); system = 'Android ' + (more?.platformVersion?.split('.')[0] || is(/Android (\d+)/) || '')
  }
  else { what = 'Computer'; system = /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : '' }
  const app = [[/Instagram/, 'Instagram'], [/FBAN|FBAV|FB_IAB/, 'Facebook'], [/Edg/, 'Edge'], [/OPR|OPT\//, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']].find(([r]) => r.test(ua))?.[1]
  return [what, system.trim(), app].filter(Boolean).join(', ')
}

/* ---------- the list ---------- */
const PAGES = ['cover', 'signs 1 and 2', 'signs 3 and 4', 'signs 5 and 6', 'signs 7 and 8', 'signs 9 to 11', 'signs 12 to 14', 'signs 15 and 16', 'signs 17 and 18', 'signs 19 to 22', 'sign 23', 'signs 24 and 25', 'signs 26 to 28', 'signs 29 and 30, and your score', 'what Google cares about']
const IN_APP = /Instagram|FBAN|FBAV|FB_IAB/.test(navigator.userAgent), STORE = 'slop-unlocked'
const remember = () => { try { sessionStorage.setItem(STORE, '1') } catch {} }
const remembered = () => { try { return sessionStorage.getItem(STORE) === '1' } catch { return false } }
function show(moveFocus, keepKey = '') {
  $('#ask').hidden = $('#sent').hidden = true; $('#list').hidden = false; document.body.classList.add('got'); scene.classList.add('binned'); $('#rounak').src = '/slop/rounak-proud.webp'
  $('#pages').innerHTML = PAGES.map((p, i) => `<img src="/slop/page-${i + 1}.webp" width="1200" height="1822" alt="Page ${i + 1} of the list: ${p}" ${i > 1 ? 'loading="lazy"' : ''} decoding="async">`).join('')
  $('#stuck').hidden = !IN_APP
  remember()
  // Inside Instagram, keep the real ?k= key so "Open in browser" still validates; everywhere else, keep a clean URL with no #list bypass
  history.replaceState(null, '', IN_APP && keepKey ? `${location.pathname}?k=${encodeURIComponent(keepKey)}` : location.pathname)
  scrollTo(0, 0); if (moveFocus) $('#list h1').focus({ preventScroll: true })
}
const submit = form.querySelector('[type=submit]')
const drop = () => { scene.classList.add('binned'); return new Promise(r => setTimeout(r, calm ? 0 : 1150)) }
async function open() {
  if (submit.disabled) return
  const address = email.value.trim(); email.blur(); submit.disabled = true
  if (SHEET) {
    submit.textContent = 'Sending it to you'
    const answer = await ask({ email: address, website: $('#website').value, page: PAGE, reel: REEL, device: await device() })
    submit.textContent = 'Get the list'; submit.disabled = false
    if (answer && !answer.ok) return complain('That address was not accepted. Have another look?')
    if (answer && answer.sent) { await drop(); $('#ask').hidden = true; $('#sent').hidden = false; $('#to').textContent = address; $('#rounak').src = '/slop/rounak-proud.webp'; scrollTo(0, 0); return $('#sent h1').focus({ preventScroll: true }) }
  }
  await drop(); show(true) // the day's emails are used up, or Google is not answering: nobody leaves empty-handed
}
$('#change').onclick = () => { $('#sent').hidden = true; $('#ask').hidden = false; scene.classList.remove('binned'); $('#rounak').src = '/slop/rounak-unimpressed.webp'; email.focus(); email.select() }

const key = new URLSearchParams(location.search).get('k'), validKey = key && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)
if (location.hash) history.replaceState(null, '', location.pathname + location.search) // #list or any other hash never skips the email form
if (validKey) {
  if (!SHEET) show(false, key)
  else {
    $('#how').textContent = 'Opening your list…'; form.hidden = true
    ask({ key }, 3).then(r => {
      if (!r || r.ok) show(false, key) // verified key (or Google temporarily unreachable): open the list
      else { form.hidden = false; $('#how').textContent = 'That link was not recognised. Enter your email and I’ll send you a fresh link.'; history.replaceState(null, '', location.pathname) }
    })
  }
} else {
  if (key) history.replaceState(null, '', location.pathname)
  if (remembered()) show(false)
}

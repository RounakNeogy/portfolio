// Runs on Vercel. Google's script cannot see where a visitor is, so this adds it and passes the message on.
import { SHEET } from '../src/sheet.js'

const country = code => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) } catch { return code } }
const city = text => { try { return decodeURIComponent(text) } catch { return text } }

export async function POST(request) {
  const no = status => Response.json({ ok: false }, { status })
  if (!SHEET) return no(503)
  const text = await request.text(); if (text.length > 4000) return no(413)
  let data; try { data = JSON.parse(text) } catch { return no(400) }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return no(400)

  const h = name => request.headers.get(name) || ''
  data.ip = h('x-real-ip') || h('x-forwarded-for').split(',')[0].trim()
  data.location = [city(h('x-vercel-ip-city')), h('x-vercel-ip-country-region'), h('x-vercel-ip-country') && country(h('x-vercel-ip-country'))].filter(Boolean).join(', ') // worked out from the IP, so roughly the city
  try {
    const answer = await fetch(SHEET, { method: 'POST', body: JSON.stringify(data), signal: AbortSignal.timeout(25000) })
    return Response.json(await answer.json())
  } catch { return no(502) }
}

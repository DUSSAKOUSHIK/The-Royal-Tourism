import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import compression from 'compression'
import express from 'express'
import nodemailer from 'nodemailer'
import { openMedia } from './media.mjs'
import { openStore } from './store.mjs'
import { DEST_SHAPE, PACK_SHAPE, SITE as DEFAULTS, complete, conform, okPhoto, paths, render, seoFor } from '../dist/server/entry-server.js'

const ROOT = resolve(import.meta.dirname, '..')
// Vercel's code folder is read-only, so fall back to its temporary folder there.
const DATA = resolve(process.env.DATA_DIR ?? (process.env.VERCEL ? '/tmp/data' : join(ROOT, 'data')))
const SITE = (process.env.SITE_URL ?? 'https://theroyaltourism.in').replace(/\/$/, '')
const PORT = Number(process.env.PORT ?? 3000)
const HASH = process.env.ADMIN_PASSWORD_HASH ?? ''
const LIVE = process.env.NODE_ENV === 'production'
// Staging copies must not be indexed, or they compete with the real site.
const INDEX = process.env.ALLOW_INDEXING === '1'
mkdirSync(DATA, { recursive: true })

const store = await openStore(join(DATA, 'royal.db'), JSON.parse(readFileSync(join(ROOT, 'content/seed.json'), 'utf8')), DEFAULTS)
const media = await openMedia(join(DATA, 'uploads'))
const mailer = process.env.SMTP_URL && process.env.ALERT_TO ? nodemailer.createTransport(process.env.SMTP_URL) : null
const tidy = () => store.purge().then(n => n && console.log(`Deleted ${n} enquiries older than 12 months`)).catch(e => console.error('Clean-up failed:', e.message))
void tidy(); setInterval(tidy, 24 * 36e5).unref()
const html = readFileSync(join(ROOT, 'dist/client/index.html'), 'utf8')
const app = express()
app.disable('x-powered-by')
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY))

app.use(compression())
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob: https://res.cloudinary.com; style-src 'self' 'unsafe-inline'; script-src 'self'; media-src 'self' https://res.cloudinary.com; connect-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
    ...(LIVE ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}), ...(INDEX ? {} : { 'X-Robots-Tag': 'noindex' }),
  })
  next()
})

// Simple in-memory limiter: fine for one process, which is all this site needs.
const limit = (max, ms) => {
  const hits = new Map()
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.until < now) hits.delete(k) }, ms).unref()
  return (req, res, next) => {
    const now = Date.now(), h = hits.get(req.ip)
    if (!h || h.until < now) { hits.set(req.ip, { n: 1, until: now + ms }); return next() }
    if (++h.n > max) return res.status(429).json({ error: 'Too many tries. Wait a few minutes and try again.' })
    next()
  }
}
const json = express.json({ limit: '4mb' })
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '')
const slug = v => (/^[a-z0-9][a-z0-9-]{0,110}$/.test(v) ? v : '')
const bad = (res, error, code = 400) => res.status(code).json({ error })

/* Public API */
const api = express.Router()
api.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (req.method !== 'GET') {
    // The browser always sends Origin on these requests; a different host means another site is posting as the visitor.
    const o = req.get('origin')
    try { if (o && new URL(o).host !== req.get('host')) return bad(res, 'Request refused.', 403) } catch { return bad(res, 'Request refused.', 403) }
  }
  next()
})
const pub = async () => { const c = await store.content(); return { ...c, posts: c.posts.map(({ body, ...p }) => p), month: new Date(Date.now() + 5.5 * 36e5).getUTCMonth() + 1 } }
api.get('/content', async (_, res) => res.json(await pub()))
api.get('/posts/:slug', async (req, res) => { const p = (await store.content()).posts.find(x => x.slug === req.params.slug); p ? res.json({ body: p.body ?? '' }) : bad(res, 'Not found', 404) })
api.post('/enquiries', limit(8, 10 * 60e3), json, async (req, res) => {
  const b = req.body ?? {}, e = { name: text(b.name, 80), phone: text(b.phone, 18), destination: text(b.destination, 60), month: text(b.month, 12), travellers: text(b.travellers, 80), message: text(b.message, 1100), page: text(b.page, 90) }
  if (!e.name) return bad(res, 'Enter your name.')
  if (!/^[+\d][\d\s-]{8,17}$/.test(e.phone)) return bad(res, 'Enter a phone number with at least 10 digits.')
  if (b.consent !== true) return bad(res, 'Tick the box so we may contact you.')
  await store.addEnquiry(e)
  mailer?.sendMail({ from: process.env.ALERT_FROM ?? process.env.ALERT_TO, to: process.env.ALERT_TO, subject: `New enquiry: ${e.name.replace(/[\r\n]/g, ' ')}, ${e.destination || 'destination open'}`, text: `${e.name}\n${e.phone}\n\nDestination: ${e.destination || 'Not sure yet'}\nMonth: ${e.month || 'Flexible'}\nTravellers: ${e.travellers || 'Not given'}\n\n${e.message}\n\nOpen it: ${SITE}/admin` }).catch(x => console.error('Enquiry saved, but the email alert failed:', x.message))
  if (process.env.ENQUIRY_WEBHOOK) fetch(process.env.ENQUIRY_WEBHOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(e), signal: AbortSignal.timeout(8000) }).catch(x => console.error('Enquiry saved, but the webhook failed:', x.message))
  res.status(201).json({ ok: true })
})
api.post('/subscribe', limit(5, 10 * 60e3), json, async (req, res) => {
  const email = text(req.body?.email, 120).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad(res, 'Enter a full email address.')
  await store.subscribe(email); res.status(201).json({ ok: true })
})

/* Admin API */
const admin = express.Router()
const digest = t => createHash('sha256').update(t).digest('hex')
const token = req => /(?:^|;\s*)rt_admin=([a-f0-9]{64})/.exec(req.get('cookie') ?? '')?.[1]
const cookie = (v, age) => `rt_admin=${v}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${age}${LIVE ? '; Secure' : ''}`
const hashOf = pw => { const salt = randomBytes(16).toString('hex'); return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}` }
const matches = (pw, hash) => { const [salt, key] = hash.split(':'); if (!salt || !key) return false; const want = Buffer.from(key, 'hex'), got = scryptSync(pw, salt, 64); return want.length === got.length && timingSafeEqual(want, got) }
// The owner signs in with the password set on the server. Staff id 0 stands for the owner.
const OWNER = { id: 0, name: 'Owner', email: 'owner', role: 'admin' }
const DUMMY = hashOf(randomBytes(12).toString('hex'))
const face = ({ name, email, role }) => ({ name, email, role })
admin.post('/login', limit(8, 15 * 60e3), json, async (req, res) => {
  const email = text(req.body?.email, 120).toLowerCase(), pw = text(req.body?.password, 200)
  if (email === 'owner' && !HASH) return bad(res, 'No owner password is set. Run "npm run password" and follow the steps.', 503)
  const who = email === 'owner' ? { ...OWNER, hash: HASH } : await store.staffBy('email', email)
  if (!matches(pw, who?.hash ?? DUMMY) || !who) return bad(res, 'That email or password is not right.', 401)
  const t = randomBytes(32).toString('hex'); await store.addSession(digest(t), Date.now() + 12 * 36e5, who.id)
  res.set('Set-Cookie', cookie(t, 12 * 3600)).json(face(who))
})
admin.use(async (req, res, next) => {
  const t = token(req), id = t ? await store.session(digest(t)) : undefined
  req.me = id === 0 ? OWNER : id ? await store.staffBy('id', id) : null
  req.me ? next() : bad(res, 'Please sign in again.', 401)
})
/** Super Admins only. Everything without this is open to Content Editors too. */
const boss = (req, res, next) => (req.me.role === 'admin' ? next() : bad(res, 'Only a Super Admin can do that.', 403))
admin.get('/me', (req, res) => res.json(face(req.me)))
admin.post('/logout', async (req, res) => { await store.dropSession(digest(token(req))); res.set('Set-Cookie', cookie('', 0)).json({ ok: true }) })
admin.post('/password', limit(8, 15 * 60e3), json, async (req, res) => {
  const next = text(req.body?.next, 200)
  if (!req.me.id) return bad(res, 'The owner password is changed on the server.')
  if (!matches(text(req.body?.now, 200), req.me.hash)) return bad(res, 'Your current password is not right.')
  if (next.length < 12) return bad(res, 'Use at least 12 characters.')
  await store.setHash(req.me.id, hashOf(next), digest(token(req))); res.json({ ok: true })
})
admin.get('/staff', boss, async (_, res) => res.json(await store.staff()))
admin.post('/staff', boss, json, async (req, res) => {
  const b = req.body ?? {}, email = text(b.email, 120).toLowerCase(), name = text(b.name, 80), pw = text(b.password, 200)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad(res, 'Enter a name and a full email address.')
  if (pw.length < 12) return bad(res, 'Use a password of at least 12 characters.')
  if (await store.staffBy('email', email)) return bad(res, 'Someone with that email can already sign in.')
  await store.addStaff({ name, email, role: b.role === 'admin' ? 'admin' : 'editor', hash: hashOf(pw) }); res.status(201).json(await store.staff())
})
admin.delete('/staff/:id', boss, async (req, res) => { const id = Number(req.params.id); if (!Number.isInteger(id) || id === req.me.id) return bad(res, 'You cannot remove yourself.'); await store.dropStaff(id); res.json(await store.staff()) })
admin.get('/subscribers', boss, async (_, res) => res.json(await store.subscribers()))
admin.get('/enquiries', boss, async (_, res) => res.json(await store.enquiries()))
admin.post('/enquiries/:id', boss, json, async (req, res) => (['new', 'called', 'quoted', 'booked', 'closed'].includes(req.body?.status) && (await store.setStatus(Number(req.params.id), req.body.status)) ? res.json({ ok: true }) : bad(res, 'Could not update that enquiry.')))
admin.post('/season', boss, json, async (req, res) => { if (!['auto', 'winter', 'summer', 'monsoon', 'festive'].includes(req.body?.season)) return bad(res, 'Unknown season.'); await store.setSetting('season', req.body.season); res.json({ ok: true }) })
const section = (req, res, next) => (Object.hasOwn(DEFAULTS, req.params.key) ? next() : bad(res, 'Unknown page.', 404))
admin.post('/site/:key', boss, section, json, async (req, res) => {
  const k = req.params.key; let value
  try { value = conform(DEFAULTS[k], req.body?.value, k) } catch (e) { return bad(res, e.message) }
  const need = [value.title, k === 'home' ? value.enquiryTitle : undefined, k === 'contact' ? value.phone : undefined, k === 'privacy' ? value.body : undefined]
  if (need.some(x => x === '')) return bad(res, 'The title and main text cannot be empty.')
  if (k === 'contact' && (value.phone.replace(/\D/g, '').length < 10 || value.whatsapp.replace(/\D/g, '').length < 11)) return bad(res, 'Check the phone and WhatsApp numbers. WhatsApp needs the country code, like 918977008007.')
  if (k === 'seo' && Object.values(value).some(x => !x.title)) return bad(res, 'Every page needs a Google title.')
  await store.saveSection(k, value); res.json({ value })
})
admin.post('/site/:key/undo', boss, section, async (req, res) => ((await store.undoSection(req.params.key)) ? res.json({ value: (await store.content()).site[req.params.key] }) : bad(res, 'There is no earlier version yet.')))

const src = v => (typeof v === 'string' && okPhoto(v) ? v : '')
const strings = (v, n, max) => (Array.isArray(v) ? v.slice(0, n).map(x => text(x, max)).filter(Boolean) : [])
const int = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : null)
/** Returns only known, cleaned fields. Throws a sentence a person can act on. */
const clean = {
  packages: d => ({
    ...('name' in d && { name: text(d.name, 120) }), ...('destination' in d && { destination: slug(d.destination) }),
    ...('price' in d && { price: int(d.price, 1, 1e7) ?? (() => { throw Error(`${text(d.name, 60)}: the price is not valid`) })() }),
    ...('nights' in d && { nights: int(d.nights, 0, 90) }), ...('days' in d && { days: int(d.days, 1, 90) }), ...('photo' in d && { photo: src(d.photo) || 'bal1' }),
    ...('inclusions' in d && { inclusions: strings(d.inclusions, 40, 240) }), ...('exclusions' in d && { exclusions: strings(d.exclusions, 40, 240) }),
    ...('itinerary' in d && { itinerary: (Array.isArray(d.itinerary) ? d.itinerary : []).slice(0, 40).map(x => ({ title: text(x?.title, 140), text: text(x?.text, 1500) })) }),
  }),
  destinations: d => ({
    ...('kind' in d && { kind: d.kind === 'international' ? 'international' : 'domestic' }), ...Object.fromEntries(['name', 'tagline', 'about', 'gateway', 'eat'].filter(k => k in d).map(k => [k, text(d[k], k === 'about' ? 3000 : 400)])),
    ...('months' in d && { months: [...new Set((Array.isArray(d.months) ? d.months : []).filter(m => int(m, 1, 12)))] }), ...('daysMin' in d && { daysMin: int(d.daysMin, 1, 60) ?? 3 }), ...('daysMax' in d && { daysMax: int(d.daysMax, 1, 60) ?? 5 }), ...('hero' in d && { hero: src(d.hero ?? '') || null }),
  }),
  posts: d => ({
    ...Object.fromEntries(Object.entries({ title: 140, description: 300, body: 60000, author: 80 }).filter(([k]) => k in d).map(([k, n]) => [k, text(d[k], n)])),
    ...('date' in d && { date: /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : new Date().toISOString().slice(0, 10) }), ...('destination' in d && { destination: slug(d.destination ?? '') }), ...('cover' in d && { cover: src(d.cover) || 'kp1', coverDir: d.coverDir === 'gallery' ? 'gallery' : undefined }),
  }),
}
const put = async (kind, d, db = store, tidyUp = clean[kind]) => {
  const s = slug(d?.slug); if (!s) throw Error('The web address is missing or has odd characters')
  const now = await db.get(kind, s), c = tidyUp(d), row = now ? { ...now, ...c } : complete(kind, c)
  if (!(row.name || row.title)) throw Error(`${s}: the name is missing`)
  if (kind === 'packages' && !(await db.get('destinations', row.destination))) throw Error(`${row.name}: the destination does not exist`)
  if (kind === 'packages' && !row.price) throw Error(`${row.name}: the price is missing`)
  if (kind === 'posts' && !row.body) throw Error(`${row.title}: the article is empty`)
  await db.put(kind, { ...row, slug: s }); return Boolean(now)
}
// The full editor sends every field, so the whole record is shaped and replaced.
const whole = { packages: d => { const x = conform(PACK_SHAPE, d); return { ...x, nights: x.nights || null, days: x.days || null, photo: x.photo || 'bal1' } }, destinations: d => { const x = conform(DEST_SHAPE, d); return { ...x, hero: x.hero || null } }, posts: clean.posts }
const one = kind => async (req, res) => { try { await put(kind, req.body, store, whole[kind]); res.json({ ok: true }) } catch (e) { bad(res, e.message) } }
admin.post('/posts', json, one('posts')); admin.post('/packages', json, one('packages')); admin.post('/destinations', boss, json, one('destinations'))
admin.delete('/posts/:slug', async (req, res) => { await store.drop('posts', req.params.slug); res.json({ ok: true }) })
admin.delete('/packages/:slug', async (req, res) => { await store.drop('packages', req.params.slug); res.json({ ok: true }) })
admin.delete('/destinations/:slug', boss, async (req, res) => {
  const n = (await store.content()).packages.filter(p => p.destination === req.params.slug).length
  if (n) return bad(res, `Move or delete its ${n} ${n === 1 ? 'package' : 'packages'} first.`)
  await store.drop('destinations', req.params.slug); res.json({ ok: true })
})
admin.delete('/gallery/:id', async (req, res) => { await store.drop('gallery', req.params.id); res.json({ ok: true }) })
admin.post('/gallery/:id/front', async (req, res) => { const g = await store.get('gallery', req.params.id); if (!g) return bad(res, 'That photo is gone.', 404); await store.put('gallery', g, true); res.json({ ok: true }) })
admin.post('/gallery', json, async (req, res) => {
  const b = req.body ?? {}, id = slug(b.id), w = int(b.w, 1, 8000), h = int(b.h, 1, 8000), s = src(b.src ?? '')
  if (!id || !w || !h || !s) return bad(res, 'That photo could not be saved.')
  await store.put('gallery', { id, slug: id, category: ['couples', 'families', 'groups'].includes(b.category) ? b.category : 'groups', w, h, alt: text(b.alt, 160) || 'Travellers on a Royal Tourism trip', src: s }, true); res.status(201).json({ ok: true })
})
admin.post('/upload', express.raw({ type: 'image/webp', limit: '4mb' }), async (req, res) => {
  const b = req.body
  if (!Buffer.isBuffer(b) || b.length < 20 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return bad(res, 'That file is not a photo we can use.')
  try { res.status(201).json({ src: await media.save(b) }) } catch (e) { if (e.shown) return bad(res, e.message, 502); throw e }
})
admin.post('/import', boss, json, async (req, res) => {
  const { kind, rows } = req.body ?? {}
  if (!Object.hasOwn(clean, kind ?? '') || !Array.isArray(rows) || rows.length > 5000) return bad(res, 'That import could not be read.')
  const out = { added: 0, updated: 0, failed: [] }
  await store.batch(async db => { for (const [i, r] of rows.entries()) { let d; try { d = clean[kind](r); d.slug = r.slug } catch (e) { out.failed.push({ row: i + 1, reason: e.message }); continue } const why = await put(kind, d, db, x => { const { slug: _, ...rest } = x; return rest }).then(u => { u ? out.updated++ : out.added++ }, e => { if (e.code) throw e; return e.message }); if (why) out.failed.push({ row: i + 1, reason: why }) } })
  res.json(out)
})
api.use('/admin', admin)
api.use((_, res) => bad(res, 'Not found', 404))
app.use('/api', api)

/* Old addresses */
app.get(/^\/category\//, (_, res) => res.status(410).type('text').send('This address has been retired. Start at ' + SITE)) // encrypted duplicates from the old sitemap
app.get('/holidays/:theme/destination/:slug{/package/:pack}', async (req, res, next) => {
  const { theme, slug: s, pack } = req.params, d = await store.get('destinations', s)
  return d && d.kind !== theme ? res.redirect(301, `/holidays/${d.kind}/destination/${s}${pack ? `/package/${pack}` : ''}`) : next()
})

/* Files */
app.use('/uploads', express.static(join(DATA, 'uploads'), { maxAge: '1y', immutable: true, index: false }))
app.use('/assets', express.static(join(ROOT, 'dist/client/assets'), { maxAge: '1y', immutable: true, index: false, fallthrough: false }))
app.use(express.static(join(ROOT, 'dist/client'), { maxAge: '30d', index: false, redirect: false }))
app.get('/robots.txt', (_, res) => res.type('text').send(INDEX ? `User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n'))
app.get('/sitemap.xml', async (_, res) => res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths(await pub()).map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`))

/* Pages */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const safe = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '')
app.get(/.*/, async (req, res, next) => {
  try {
    if (req.path !== '/' && req.path.endsWith('/')) return res.redirect(301, '/' + req.path.replace(/^\/+|\/+$/g, ''))
    const c = await pub(), full = await store.content(), path = decodeURI(req.path)
    const m = /^\/blogs\/([^/]+)$/.exec(path); if (m) c.posts = c.posts.map(p => (p.slug === m[1] ? { ...p, body: full.posts.find(x => x.slug === p.slug).body } : p))
    const s = seoFor(path, c), url = SITE + (s.path === '/' ? '/' : s.path), img = /^https:/.test(s.image ?? '') ? s.image : SITE + (s.image ? (s.image.startsWith('/') ? s.image : '/' + s.image) : '/brand/og.jpg')
    const head = [`<title>${esc(s.title)}</title>`, s.description && `<meta name="description" content="${esc(s.description)}" />`,
      s.noindex || !INDEX ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${esc(url)}" />\n<meta name="robots" content="index, follow, max-image-preview:large" />`,
      `<meta property="og:type" content="${m ? 'article' : 'website'}" />`, '<meta property="og:site_name" content="The Royal Tourism" />', '<meta property="og:locale" content="en_IN" />', `<meta property="og:title" content="${esc(s.title)}" />`, `<meta property="og:description" content="${esc(s.description)}" />`, `<meta property="og:url" content="${esc(url)}" />`, `<meta property="og:image" content="${esc(img)}" />`, '<meta name="twitter:card" content="summary_large_image" />',
      '<meta name="google-site-verification" content="ukPjqxmZPIQhL6wkrBa4KuWtbFtClxRbHGYQ00O8lLA" />', ...s.ld.map(x => `<script type="application/ld+json">${safe(x)}</script>`)].filter(Boolean).join('\n')
    const body = path.startsWith('/admin') ? await render('/admin', c) : await render(path, c)
    res.status(s.status ?? 200).set('Cache-Control', 'public, max-age=0, must-revalidate').type('html').send(html.replace('<!--head-->', () => head).replace('<!--app-->', () => body).replace('<!--data-->', () => `<script type="application/json" id="content">${safe(c)}</script>`))
  } catch (e) { next(e) }
})
app.use((e, req, res, _next) => {
  const code = e.status && e.status < 500 ? e.status : e instanceof URIError ? 400 : 500
  if (code === 500) console.error(req.method, req.path, e) // the details stay in the log, never on the page
  if (req.path.startsWith('/api')) return bad(res, code === 413 ? 'That file is too big.' : 'Something went wrong on our side. Try again in a minute.', code)
  res.status(code).type('html').send('<!doctype html><meta name="viewport" content="width=device-width"><title>Something went wrong</title><body style="font:18px/1.5 sans-serif;padding:15vh 8vw;color:#2e1029"><h1>Something went wrong on our side</h1><p>Please try again, or call <a href="tel:+918977008007">+91 89770 08007</a>.</p>')
})
if (!existsSync(join(ROOT, 'dist/client/index.html'))) throw Error('Run "npm run build" first')
if (!process.env.VERCEL) app.listen(PORT, () => console.log(`The Royal Tourism is running on port ${PORT}, data in ${store.kind}, photos in ${media.kind}${INDEX ? '' : ' (hidden from search engines until ALLOW_INDEXING=1)'}`))

export default app

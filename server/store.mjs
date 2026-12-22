import { openDb } from './db.mjs'

const KINDS = ['destinations', 'packages', 'posts', 'gallery']
export const openStore = async (file, seed, site) => {
  const db = await openDb(file), { run } = db
  for (const t of [
    'items (kind TEXT, slug TEXT, pos DOUBLE PRECISION, json TEXT NOT NULL, updated TEXT, PRIMARY KEY (kind, slug))', `enquiries (id ${db.id}, at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', json TEXT NOT NULL)`,
    'subscribers (email TEXT PRIMARY KEY, at TEXT NOT NULL)', 'settings (key TEXT PRIMARY KEY, value TEXT)', `staff (id ${db.id}, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL, hash TEXT NOT NULL)`, 'sessions (id TEXT PRIMARY KEY, until BIGINT NOT NULL, staff BIGINT NOT NULL)',
  ]) await run(`CREATE TABLE IF NOT EXISTS ${t}`)
  const now = () => new Date().toISOString()
  let cache = null, at = 0
  const touch = () => { cache = null }
  const putWith = q => async (kind, d, first = false) => {
    const { rows: [e] } = await q('SELECT COALESCE(MIN(pos),0) lo, COALESCE(MAX(pos),0) hi FROM items WHERE kind=?', kind)
    await q(`INSERT INTO items (kind, slug, pos, json, updated) VALUES (?,?,?,?,?) ON CONFLICT (kind, slug) DO UPDATE SET json=excluded.json, updated=excluded.updated${first ? ', pos=excluded.pos' : ''}`, kind, d.slug ?? d.id, first ? e.lo - 1 : e.hi + 1, JSON.stringify(d), now()); touch()
  }
  const getWith = q => async (kind, slug) => { const r = (await q('SELECT json FROM items WHERE kind=? AND slug=?', kind, String(slug))).rows[0]; return r && JSON.parse(r.json) }
  const setting = async (k, q = run) => (await q('SELECT value FROM settings WHERE key=?', k)).rows[0]?.value
  const setSetting = async (k, v, q = run) => { await q('INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT (key) DO UPDATE SET value=excluded.value', k, v); touch() }
  // Seed once. A flag, not a row count, so deleting every post does not bring the samples back.
  if (!(await setting('seeded'))) await db.tx(async q => { const put = putWith(q); for (const k of KINDS) for (const d of seed[k]) await put(k, d); await setSetting('seeded', '1', q) })
  const content = async () => {
    // A short life, so an edit made while a second copy of the app is starting up still appears everywhere.
    if (cache && Date.now() - at < 30e3) return cache
    const out = {}
    for (const k of KINDS) out[k] = (await run('SELECT json FROM items WHERE kind=? ORDER BY pos', k)).rows.map(r => JSON.parse(r.json))
    out.posts.sort((a, b) => b.date.localeCompare(a.date))
    out.site = {}; const saved = Object.fromEntries((await run("SELECT key, value FROM settings WHERE key LIKE 'site:%'")).rows.map(r => [r.key, r.value]))
    for (const k of Object.keys(site)) out.site[k] = saved[`site:${k}`] ? { ...site[k], ...JSON.parse(saved[`site:${k}`]) } : site[k]
    out.season = (await setting('season')) ?? 'auto'; at = Date.now(); return (cache = out)
  }
  return {
    kind: db.kind, content, get: getWith(run), put: putWith(run), setSetting, touch,
    drop: async (k, s) => { await run('DELETE FROM items WHERE kind=? AND slug=?', k, s); touch() },
    batch: f => db.tx(q => f({ get: getWith(q), put: putWith(q) })).finally(touch),
    saveSection: async (k, v) => db.tx(async q => { await setSetting(`old:${k}`, (await setting(`site:${k}`, q)) ?? '', q); await setSetting(`site:${k}`, JSON.stringify(v), q) }).finally(touch),
    undoSection: async k => db.tx(async q => { const old = await setting(`old:${k}`, q); if (old === undefined) return false; const cur = await setting(`site:${k}`, q); if (old) await setSetting(`site:${k}`, old, q); else await q('DELETE FROM settings WHERE key=?', `site:${k}`); await setSetting(`old:${k}`, cur ?? '', q); return true }).finally(touch),
    addEnquiry: e => run('INSERT INTO enquiries (at, json) VALUES (?,?)', now(), JSON.stringify(e)),
    enquiries: async () => (await run('SELECT * FROM enquiries ORDER BY id DESC LIMIT 2000')).rows.map(r => ({ ...JSON.parse(r.json), id: Number(r.id), at: r.at, status: r.status })),
    setStatus: async (id, s) => Number.isInteger(id) && (await run('UPDATE enquiries SET status=? WHERE id=?', s, id)).changes > 0,
    // The privacy policy promises this: enquiries that never became bookings go after 12 months.
    purge: async () => (await run("DELETE FROM enquiries WHERE status<>'booked' AND at<?", new Date(Date.now() - 365 * 864e5).toISOString())).changes,
    subscribe: m => run('INSERT INTO subscribers (email, at) VALUES (?,?) ON CONFLICT (email) DO NOTHING', m, now()), subscribers: async () => (await run('SELECT email, at FROM subscribers ORDER BY at DESC')).rows,
    staff: async () => (await run('SELECT id, email, name, role FROM staff ORDER BY name')).rows.map(r => ({ ...r, id: Number(r.id) })),
    staffBy: async (col, v) => { const r = (await run(`SELECT * FROM staff WHERE ${col === 'id' ? 'id' : 'email'}=?`, v)).rows[0]; return r && { ...r, id: Number(r.id) } },
    addStaff: s => run('INSERT INTO staff (email, name, role, hash) VALUES (?,?,?,?)', s.email, s.name, s.role, s.hash),
    dropStaff: async id => { await run('DELETE FROM sessions WHERE staff=?', id); await run('DELETE FROM staff WHERE id=?', id) },
    setHash: async (id, h, keep) => { await run('UPDATE staff SET hash=? WHERE id=?', h, id); await run('DELETE FROM sessions WHERE staff=? AND id<>?', id, keep) },
    addSession: async (id, until, staff) => { await run('DELETE FROM sessions WHERE until<?', Date.now()); await run('INSERT INTO sessions (id, until, staff) VALUES (?,?,?)', id, until, staff) },
    session: async id => { const r = (await run('SELECT staff FROM sessions WHERE id=? AND until>?', id, Date.now())).rows[0]; return r && Number(r.staff) }, dropSession: id => run('DELETE FROM sessions WHERE id=?', id),
  }
}

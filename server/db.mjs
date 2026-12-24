/** One tiny interface over two databases: PostgreSQL when DATABASE_URL is set, a local SQLite file when it is not. */
export const openDb = async file => {
  // Vercel's Supabase integration sets POSTGRES_URL rather than DATABASE_URL.
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (url) {
    const { default: pg } = await import('pg')
    const pool = new pg.Pool({ connectionString: url.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, ''), ssl: /localhost|127.0.0.1/.test(url) ? false : { rejectUnauthorized: false }, max: 5, connectionTimeoutMillis: 10000 })
    pool.on('error', e => console.error('Database connection dropped:', e.message))
    const via = c => async (sql, ...args) => { let n = 0; const r = await c.query(sql.replace(/\?/g, () => `$${++n}`), args); return { rows: r.rows, changes: r.rowCount } }
    return { kind: 'PostgreSQL', id: 'BIGSERIAL PRIMARY KEY', run: via(pool), tx: async f => { const c = await pool.connect(); try { await c.query('BEGIN'); const x = await f(via(c)); await c.query('COMMIT'); return x } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e } finally { c.release() } } }
  }
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(file); db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000;')
  const run = async (sql, ...args) => { const s = db.prepare(sql); if (/^\s*(select)/i.test(sql) || /returning/i.test(sql)) { const rows = s.all(...args); return { rows, changes: rows.length } } return { rows: [], changes: s.run(...args).changes } }
  // One connection, so transactions wait their turn.
  let queue = Promise.resolve()
  const tx = f => { const next = queue.then(async () => { db.exec('BEGIN'); try { const x = await f(run); db.exec('COMMIT'); return x } catch (e) { db.exec('ROLLBACK'); throw e } }); queue = next.catch(() => {}); return next }
  return { kind: 'SQLite file', id: 'INTEGER PRIMARY KEY', run, tx }
}

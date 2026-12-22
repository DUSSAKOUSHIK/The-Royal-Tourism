import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Photos go to Cloudinary when CLOUDINARY_URL is set (cloudinary://key:secret@cloud), otherwise to the local folder. */
export const openMedia = async dir => {
  const m = /^cloudinary:\/\/([^:]+):([^@]+)@([\w-]+)$/.exec(process.env.CLOUDINARY_URL ?? '')
  if (process.env.CLOUDINARY_URL && !m) throw Error('CLOUDINARY_URL should look like cloudinary://key:secret@cloud-name')
  const name = b => createHash('sha256').update(b).digest('hex').slice(0, 24)
  if (!m) { await mkdir(dir, { recursive: true }); return { kind: 'local folder', save: async b => { const f = `${name(b)}.webp`; await writeFile(join(dir, f), b); return `uploads/${f}` } } }
  const [, key, secret, cloud] = m, api = process.env.CLOUDINARY_API ?? 'https://api.cloudinary.com'
  return {
    kind: 'Cloudinary', save: async b => {
      const p = { folder: 'royal-tourism', public_id: name(b), timestamp: Math.floor(Date.now() / 1000) }
      const signature = createHash('sha1').update(Object.keys(p).sort().map(k => `${k}=${p[k]}`).join('&') + secret).digest('hex')
      const f = new FormData(); Object.entries({ ...p, api_key: key, signature }).forEach(([k, v]) => f.set(k, String(v))); f.set('file', new Blob([b], { type: 'image/webp' }), 'photo.webp')
      const r = await fetch(`${api}/v1_1/${cloud}/image/upload`, { method: 'POST', body: f, signal: AbortSignal.timeout(30000) }), j = await r.json().catch(() => ({}))
      if (!r.ok || !j.public_id) { console.error('Photo upload failed:', r.status, j.error?.message); throw Object.assign(Error('The photo store did not accept that photo. Try again in a minute.'), { shown: true }) }
      return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_1400/v${j.version}/${j.public_id}.webp`
    },
  }
}

import type { SectionKey } from './site'
import { PREVIEW, type Content, type Destination, type Pack, type Photo, type Post } from './content'

export type Enquiry = { id?: number; at?: string; name: string; phone: string; destination: string; month: string; travellers: string; message: string; consent: boolean; page: string; status?: string }
export type Me = { name: string; email: string; role: 'admin' | 'editor' }
export type Staff = Me & { id: number }
export type ImportKind = 'packages' | 'destinations' | 'posts'
export type ImportResult = { added: number; updated: number; failed: { row: number; reason: string }[] }

const call = async <T,>(path: string, init?: RequestInit): Promise<T> => {
  const r = await fetch('/api' + path, { credentials: 'same-origin', ...init, headers: { ...(init?.body && typeof init.body === 'string' ? { 'content-type': 'application/json' } : {}), ...init?.headers } })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(j.error ?? 'The server did not answer. Try again in a minute.'), { status: r.status })
  return j as T
}
const post = (b: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(b) })

/** The preview build has no server: enquiries live in memory and admin changes stay in this tab. */
const mem: Enquiry[] = []
export const api = {
  enquire: async (e: Enquiry) => { if (PREVIEW) { mem.unshift({ ...e, id: mem.length + 1, at: new Date().toISOString(), status: 'new' }); return } await call('/enquiries', post(e)) },
  subscribe: async (email: string) => { if (!PREVIEW) await call('/subscribe', post({ email, consent: true })) },
  postBody: async (slug: string): Promise<string> => (await call<{ body: string }>(`/posts/${encodeURIComponent(slug)}`)).body,
  me: async (): Promise<Me | null> => { if (PREVIEW) return { name: 'Preview', email: '', role: 'admin' }; try { return await call<Me>('/admin/me') } catch { return null } },
  login: (email: string, password: string) => call<Me>('/admin/login', post({ email, password })),
  password: (now: string, next: string) => call('/admin/password', post({ now, next })),
  staff: async () => (PREVIEW ? [] : call<Staff[]>('/admin/staff')),
  addStaff: (x: { name: string; email: string; role: string; password: string }) => call<Staff[]>('/admin/staff', post(x)),
  dropStaff: (id: number) => call<Staff[]>(`/admin/staff/${id}`, { method: 'DELETE' }),
  subscribers: () => call<{ email: string; at: string }[]>('/admin/subscribers'),
  saveSection: async (key: SectionKey, value: unknown): Promise<unknown> => (PREVIEW ? value : (await call<{ value: unknown }>(`/admin/site/${key}`, post({ value }))).value),
  undoSection: async (key: SectionKey): Promise<unknown> => (await call<{ value: unknown }>(`/admin/site/${key}/undo`, post({}))).value,
  saveDest: async (d: Destination) => { if (!PREVIEW) await call('/admin/destinations', post(d)) },
  drop: async (kind: 'packages' | 'destinations', slug: string) => { if (!PREVIEW) await call(`/admin/${kind}/${encodeURIComponent(slug)}`, { method: 'DELETE' }) },
  frontPhoto: async (id: string) => { if (!PREVIEW) await call(`/admin/gallery/${encodeURIComponent(id)}/front`, post({})) },
  logout: async () => { if (!PREVIEW) await call('/admin/logout', post({})) },
  enquiries: async () => (PREVIEW ? [...mem] : call<Enquiry[]>('/admin/enquiries')),
  setStatus: async (id: number, status: string) => { if (PREVIEW) { const e = mem.find(x => x.id === id); if (e) e.status = status; return } await call(`/admin/enquiries/${id}`, post({ status })) },
  savePost: async (p: Post) => { if (!PREVIEW) await call('/admin/posts', post(p)) },
  deletePost: async (slug: string) => { if (!PREVIEW) await call(`/admin/posts/${encodeURIComponent(slug)}`, { method: 'DELETE' }) },
  savePack: async (p: Pack) => { if (!PREVIEW) await call('/admin/packages', post(p)) },
  season: async (season: string) => { if (!PREVIEW) await call('/admin/season', post({ season })) },
  addPhoto: async (p: Photo, blob: Blob): Promise<Photo> => {
    if (PREVIEW) return { ...p, src: URL.createObjectURL(blob) }
    const { src } = await call<{ src: string }>('/admin/upload', { method: 'POST', body: blob, headers: { 'content-type': 'image/webp' } })
    const saved = { ...p, src }; await call('/admin/gallery', post(saved)); return saved
  },
  upload: async (blob: Blob): Promise<string> => PREVIEW ? URL.createObjectURL(blob) : (await call<{ src: string }>('/admin/upload', { method: 'POST', body: blob, headers: { 'content-type': 'image/webp' } })).src,
  deletePhoto: async (id: string) => { if (!PREVIEW) await call(`/admin/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' }) },
  bulk: async (kind: ImportKind, rows: object[]): Promise<ImportResult> => call('/admin/import', post({ kind, rows })),
  content: () => call<Content>('/content'),
}

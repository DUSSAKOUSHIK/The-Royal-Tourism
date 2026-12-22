import type { ImportKind } from './api'
import { MONTHS } from './content'

/** CSV with quotes, embedded newlines and either comma, semicolon or tab separators. */
export const parseCsv = (src: string): string[][] => {
  const text = src.replace(/^\uFEFF/, ''), head = text.slice(0, text.indexOf('\n') + 1 || undefined)
  const sep = [',', ';', '\t'].sort((a, b) => head.split(b).length - head.split(a).length)[0]
  const rows: string[][] = []; let row: string[] = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += ch }
    else if (ch === '"' && !cell) q = true
    else if (ch === sep) { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(x => x.trim())) rows.push(row); row = [] }
    else cell += ch
  }
  row.push(cell); if (row.some(x => x.trim())) rows.push(row)
  return rows
}
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)

type Field = { key: string; label: string; need?: boolean; also: string[] }
/** `also` lists the column names the old database is likely to use, so most files map themselves. */
export const FIELDS: Record<ImportKind, Field[]> = {
  packages: [
    { key: 'name', label: 'Package name', need: true, also: ['title', 'package', 'package_name'] }, { key: 'destination', label: 'Destination', need: true, also: ['destination_name', 'destination_slug', 'place'] },
    { key: 'price', label: 'Price per person (₹)', need: true, also: ['starting_price', 'amount', 'cost', 'inr'] }, { key: 'nights', label: 'Nights', also: ['no_of_nights', 'night'] }, { key: 'days', label: 'Days', also: ['no_of_days', 'day'] },
    { key: 'inclusions', label: 'Included (split with |)', also: ['inclusion', 'included'] }, { key: 'exclusions', label: 'Not included (split with |)', also: ['exclusion', 'excluded'] }, { key: 'itinerary', label: 'Day plan (Title: text | Title: text)', also: ['itineraries', 'day_plan'] },
    { key: 'photo', label: 'Photo id or link', also: ['image', 'primary_image', 'image_url'] }, { key: 'slug', label: 'Web address', also: ['url', 'alias'] }],
  destinations: [
    { key: 'name', label: 'Name', need: true, also: ['title', 'destination', 'destination_name'] }, { key: 'kind', label: 'India or international', need: true, also: ['type', 'category', 'category_name'] }, { key: 'about', label: 'About', need: true, also: ['description', 'content'] },
    { key: 'tagline', label: 'Tagline', also: ['sub_title', 'subtitle', 'short_description'] }, { key: 'months', label: 'Best months (Oct, Nov…)', also: ['best_months', 'best_time', 'season'] }, { key: 'daysMin', label: 'Shortest trip (days)', also: ['min_days'] }, { key: 'daysMax', label: 'Longest trip (days)', also: ['max_days'] },
    { key: 'gateway', label: 'Getting there', also: ['airport', 'nearest_airport'] }, { key: 'eat', label: 'What to eat', also: ['food', 'cuisine'] }, { key: 'hero', label: 'Photo id or link', also: ['image', 'primary_image', 'photo'] }, { key: 'slug', label: 'Web address', also: ['url', 'alias'] }],
  posts: [
    { key: 'title', label: 'Title', need: true, also: ['name', 'heading'] }, { key: 'body', label: 'Article', need: true, also: ['content', 'description_long', 'text'] }, { key: 'description', label: 'Summary', also: ['excerpt', 'meta_description', 'short_description'] },
    { key: 'date', label: 'Date (YYYY-MM-DD)', also: ['created_at', 'published_at', 'publish_date'] }, { key: 'author', label: 'Author', also: ['author_name', 'written_by'] }, { key: 'destination', label: 'Destination', also: ['destination_slug'] }, { key: 'cover', label: 'Photo id or link', also: ['image', 'primary_image'] }, { key: 'slug', label: 'Web address', also: ['url', 'alias'] }],
}
const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
export const guess = (kind: ImportKind, head: string[]) => Object.fromEntries(FIELDS[kind].map(f => [f.key, head.findIndex(h => [f.key, f.label, ...f.also].some(n => flat(n) === flat(h)))]))

const num = (s = '') => { const n = Number(s.replace(/[₹,\s]|INR|Rs\.?/gi, '')); return s.trim() && Number.isFinite(n) ? Math.round(n) : null }
const list = (s = '') => s.split('|').map(x => x.trim()).filter(Boolean)
const months = (s = '') => s.split(/[^A-Za-z0-9]+/).map(x => (/^\d+$/.test(x) ? +x : x.length >= 3 ? MONTHS.findIndex(m => m.toLowerCase().startsWith(x.toLowerCase())) + 1 : 0)).filter(m => m >= 1 && m <= 12)

export type Checked = { row: number; data: Record<string, unknown>; errors: string[] }
export const check = (kind: ImportKind, rows: string[][], map: Record<string, number>, dests: { slug: string; name: string }[]): Checked[] => {
  const seen = new Set<string>()
  return rows.map((r, i) => {
    const g = (k: string) => (map[k] >= 0 ? (r[map[k]] ?? '').trim() : ''), errors: string[] = []
    FIELDS[kind].filter(f => f.need && !g(f.key)).forEach(f => errors.push(`${f.label} is empty`))
    const find = (v: string) => dests.find(d => [d.slug, d.slug.replace('royal-', ''), flat(d.name)].includes(v.toLowerCase()) || flat(d.name) === flat(v.replace(/^royal\s+/i, '')) || d.slug === slugify(v))
    let data: Record<string, unknown>
    if (kind === 'packages') {
      const d = find(g('destination')), price = num(g('price'))
      if (g('destination') && !d) errors.push(`"${g('destination')}" is not a destination on the site`)
      if (g('price') && (price === null || price <= 0)) errors.push(`"${g('price')}" is not a price`)
      data = { slug: slugify(g('slug') || g('name')), destination: d?.slug ?? '', name: g('name'), price: price ?? 0, nights: num(g('nights')), days: num(g('days')), photo: g('photo'), inclusions: list(g('inclusions')), exclusions: list(g('exclusions')), itinerary: list(g('itinerary')).map(x => { const k = x.indexOf(':'); return k > 0 ? { title: x.slice(0, k).trim(), text: x.slice(k + 1).trim() } : { title: x, text: '' } }) }
    } else if (kind === 'destinations') {
      const t = g('kind').toLowerCase(), known = /domestic|india\b/.test(t) ? 'domestic' : /inter|abroad|world/.test(t) ? 'international' : ''
      if (t && !known) errors.push(`"${g('kind')}" should be India or international`)
      const s = slugify(g('slug') || g('name')), ms = months(g('months'))
      data = { slug: s.startsWith('royal-') ? s : `royal-${s}`, kind: known, name: g('name').replace(/^royal\s+/i, ''), tagline: g('tagline'), about: g('about'), months: ms.length ? ms : [10, 11, 12, 1, 2, 3], daysMin: num(g('daysMin')) ?? 3, daysMax: num(g('daysMax')) ?? 5, gateway: g('gateway') || 'Ask us for the best route', hero: g('hero') || null, see: [], do: [], eat: g('eat') || 'Ask us for our favourite places.', interests: [] }
    } else {
      const raw = g('date'), dt = raw && !Number.isNaN(Date.parse(raw)) ? raw.slice(0, 10) : ''
      if (raw && !/^\d{4}-\d{2}-\d{2}/.test(raw)) errors.push(`"${raw}" should look like 2026-12-18`)
      const body = g('body').replace(/<\/(p|div|h\d|ul|ol)>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n').replace(/<h\d[^>]*>/gi, '## ').replace(/<li[^>]*>/gi, '- ').replace(/<\/li>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\n{3,}/g, '\n\n').trim()
      data = { slug: slugify(g('slug') || g('title')), title: g('title'), body, description: g('description') || body.replace(/^##.*$/gm, '').replace(/\s+/g, ' ').trim().slice(0, 155), date: dt || new Date().toISOString().slice(0, 10), author: g('author') || 'The Royal Tourism team', destination: find(g('destination'))?.slug ?? '', cover: g('cover') || 'kp1' }
    }
    // Only send what the file really contained, so an update never blanks or resets existing content.
    const auto = ['see', 'do', 'interests']
    const gave = (k: string) => k === 'slug' || (!auto.includes(k) && Boolean(g(k)))
    data = Object.fromEntries(Object.entries(data).filter(([k]) => gave(k)))
    const s = String(data.slug)
    if (seen.has(s)) errors.push('Same web address as an earlier row'); else if (s) seen.add(s)
    return { row: i + 2, data, errors }
  })
}

/** Fills the gaps when an imported row is new to the site. */
export const complete = (kind: ImportKind, d: Record<string, unknown>): Record<string, unknown> => {
  if (kind === 'packages') return { nights: null, days: null, inclusions: [], exclusions: [], itinerary: [], photo: 'bal1', ...d }
  if (kind === 'destinations') return { tagline: '', months: [10, 11, 12, 1, 2, 3], daysMin: 3, daysMax: 5, gateway: 'Ask us for the best route', hero: null, see: [], do: [], eat: 'Ask us for our favourite places.', interests: [], ...d }
  const text = String(d.body ?? '').replace(/^##.*$/gm, '').replace(/\s+/g, ' ').trim().slice(0, 155)
  return { description: text, date: new Date().toISOString().slice(0, 10), author: 'The Royal Tourism team', destination: '', cover: 'kp1', ...d }
}

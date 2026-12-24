import { createContext, useContext } from 'react'
import type { Site } from './site'

export type Place = { name: string; text: string; photo: string | null }
export type Destination = {
  slug: string; kind: 'domestic' | 'international'; name: string; tagline: string; about: string
  months: number[]; daysMin: number; daysMax: number; gateway: string; hero: string | null; videoLink?: string
  see: Place[]; do: { name: string; text: string }[]; eat: string; interests: string[]
}
export type Pack = {
  slug: string; destination: string; name: string; price: number; days: number | null; nights: number | null
  photo: string; itinerary: { title: string; text: string }[]; inclusions: string[]; exclusions: string[]
}
export type Post = {
  slug: string; title: string; description: string; cover: string; coverDir?: string; date: string
  destination: string; author: string; body?: string
}
export type Photo = { id: string; category: string; w: number; h: number; alt: string; src: string }
export type Content = { destinations: Destination[]; packages: Pack[]; posts: Post[]; gallery: Photo[]; month: number; season?: Season | 'auto'; site: Site }
export type Season = 'winter' | 'summer' | 'monsoon' | 'festive'

export const PREVIEW = import.meta.env.VITE_PREVIEW === '1'
/** The preview ships its photos in one file; main.tsx turns them into blob links first. */
export const packed: Record<string, string> = {}
export const asset = (p: string) => packed[p.replace(/^\//, '')] ?? (/^(https?:|blob:|data:)/.test(p) ? p : import.meta.env.BASE_URL + p.replace(/^\//, ''))
export const place = (id: string, small = false) => asset(/[/:]/.test(id) ? id : `img/places/${id}${small && !PREVIEW && id !== 'dubai-wide' ? '-s' : ''}.webp`)

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const url = {
  dest: (d: Destination) => `/holidays/${d.kind}/destination/${d.slug}`,
  pack: (p: Pack, d: Destination) => `/holidays/${d.kind}/destination/${d.slug}/package/${p.slug}`,
  month: (m: number) => `/when-to-go/${MONTHS[m - 1].toLowerCase()}`,
}
export const packsFor = (c: Content, slug: string) => c.packages.filter(p => p.destination === slug).sort((a, b) => a.price - b.price)
export const fromPrice = (c: Content, slug: string) => packsFor(c, slug)[0]?.price ?? null
export const duration = (p: Pack) => (p.nights && p.days ? `${p.nights} nights, ${p.days} days` : 'Length on request')

/** "October to March" from [10,11,12,1,2,3]; separate runs are joined with "and". */
export const monthRange = (ms: number[]) => {
  const runs: number[][] = []
  ms.forEach(m => {
    const last = runs.at(-1)
    if (last && (last.at(-1)! % 12) + 1 === m) last.push(m)
    else runs.push([m])
  })
  return runs.map(r => (r.length === 1 ? MONTHS[r[0] - 1] : `${MONTHS[r[0] - 1]} to ${MONTHS[r.at(-1)! - 1]}`)).join(' and ')
}

export const SEASON_KEYS: Season[] = ['winter', 'summer', 'monsoon', 'festive']
export const seasonOf = (m: number, site: Site): Season => SEASON_KEYS.find(s => site.seasons[s].months.includes(m)) ?? 'winter'
export const COMPANY = 'The Royal Tourism'
export const ORIGIN = 'https://theroyaltourism.in'
export const telOf = (phone: string) => 'tel:' + phone.replace(/[^+\d]/g, '')
export const waTo = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

export type Store = { content: Content; setContent: (f: (c: Content) => Content) => void }
export const Ctx = createContext<Store>(null!)
export const useContent = () => useContext(Ctx).content
export const useBiz = () => { const k = useContext(Ctx).content.site.contact; return { ...k, tel: telOf(k.phone), tel2: telOf(k.phone2), wa: (text: string) => waTo(k.whatsapp, text) } }
export const useStore = () => useContext(Ctx)

export const faqFor = (c: Content, d: Destination) => {
  const p = fromPrice(c, d.slug)
  return [
    { q: `What is the best time to visit ${d.name}?`, a: `${monthRange(d.months)} is the most comfortable time for most travellers. Tell us your dates and we will say honestly whether they suit ${d.name}.` },
    { q: `How many days do you need for ${d.name}?`, a: `Plan on ${d.daysMin} to ${d.daysMax} days. Shorter trips work if you pick one area and stay put.` },
    { q: `How do you get to ${d.name} from Hyderabad?`, a: d.slug === 'royal-hyderabad' ? 'You are already here. Visitors arrive at Hyderabad airport (HYD) or by rail, and we can arrange pick-up from either.' : d.slug === 'royal-europe' ? 'It depends on your route. We choose the arrival and departure cities with you, so you are not doubling back.' : `The usual way in is ${d.gateway}. We can book the travel with your stay or leave it out if you have tickets.` },
    { q: `How much does a ${d.name} package cost?`, a: p ? `Our ${d.name} packages start at ${inr(p)} per person. The final price depends on your dates, hotels and group size, and you get it in writing before you pay.` : `We price ${d.name} trips on request, because hotels and dates change the cost a lot. Send your month and group size for a written quote.` },
    { q: `Can I change the ${d.name} itinerary?`, a: 'Yes. Every package is a starting point. Change the hotels, add a day or drop a stop, and we will reprice it.' },
  ]
}

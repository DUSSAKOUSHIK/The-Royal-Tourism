import { COMPANY, type Content, MONTHS, ORIGIN, duration, faqFor, fromPrice, inr, monthRange, packsFor, telOf, url } from './content'

export type Seo = { title: string; description: string; path: string; image?: string; noindex?: boolean; status?: number; ld: object[] }
const abs = (p: string) => ORIGIN + p
const crumbs = (...c: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...c].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
})
const faq = (qs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: qs.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
})
const office = (o: Content['site']['contact']['offices'][number]) => ({ '@type': 'PostalAddress', streetAddress: o.street, addressLocality: o.city, addressRegion: o.region, postalCode: o.zip, addressCountry: 'IN' })
const agencyFor = ({ contact: k, about }: Content['site']) => ({
  '@context': 'https://schema.org', '@type': 'TravelAgency', '@id': abs('/#agency'), name: COMPANY, url: abs('/'),
  logo: abs('/brand/royal-tourism-logo-original.png'), image: abs('/brand/og.jpg'), telephone: telOf(k.phone).slice(4), email: k.email,
  ...(k.offices[0] ? { address: office(k.offices[0]) } : {}), hasMap: k.mapLink, areaServed: 'IN', sameAs: [k.instagramLink, k.facebookLink, k.youtubeLink].filter(Boolean), founder: { '@type': 'Person', name: about.founderName },
  department: k.offices.slice(1).map(o => ({ '@type': 'TravelAgency', name: `${COMPANY}, ${o.city}`, telephone: telOf(o.phone).slice(4), email: o.email, address: office(o) })),
})
const cut = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[,.;]$/, '') + '…')

/** Short names for the breadcrumb trail. */
const CRUMB: Record<string, string> = { '/holidays/domestic': 'India', '/holidays/international': 'International', '/holidays/honeymoon-packages': 'Honeymoons', '/holidays/weekend-trips': 'Weekend trips', '/holidays/any-festival': 'Festival trips', '/corporate-tour': 'Corporate', '/visa': 'Visa', '/flights': 'Flights', '/post-wedding-shoot': 'Post-wedding shoot', '/gift-cards': 'Gift cards', '/gallery': 'Gallery', '/about-us': 'About us', '/blogs': 'Blog', '/contact-us': 'Contact', '/privacy-policy': 'Privacy policy', '/when-to-go': 'When to go' }
export const visaSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
/** A country page only goes to Google once staff have filled in its current rule. */
export const visaReady = (v: { rule: string; documents: string[] }) => Boolean(v.rule && v.documents.length)

export const paths = (c: Content): string[] => [
  '/', ...Object.keys(CRUMB), ...c.site.visa.countries.filter(visaReady).map(v => `/visa/${visaSlug(v.name)}`), ...MONTHS.map((_, i) => url.month(i + 1)), ...c.destinations.map(url.dest),
  ...c.packages.flatMap(p => { const d = c.destinations.find(x => x.slug === p.destination); return d ? [url.pack(p, d)] : [] }),
  ...c.posts.map(p => `/blogs/${p.slug}`),
]

export const seoFor = (raw: string, c: Content): Seo => {
  const path = raw.replace(/\/+$/, '') || '/'
  const agency = agencyFor(c.site), meta = c.site.seo as Record<string, { title: string; description: string }>
  if (path === '/') return { path, ...meta['/'], image: '/brand/og.jpg', ld: [agency, { '@context': 'https://schema.org', '@type': 'WebSite', name: COMPANY, url: abs('/') }, faq(c.site.home.questions)] }
  if (path.startsWith('/admin')) return { path, title: 'Admin', description: '', noindex: true, ld: [] }
  const s = CRUMB[path] && meta[path]
  if (s) return { path, title: `${s.title}${s.title.includes('Royal Tourism') ? '' : ' | The Royal Tourism'}`, description: s.description, ld: [crumbs([CRUMB[path], path]), ...(path === '/contact-us' || path === '/about-us' ? [agency] : [])] }
  const seg = path.split('/').slice(1)
  if (seg[0] === 'visa' && seg.length === 2) {
    const v = c.site.visa.countries.find(x => visaSlug(x.name) === seg[1])
    if (v) return { path, noindex: !visaReady(v), title: `${v.name} Visa Help in Hyderabad | The Royal Tourism`, description: cut(`${v.name} visa help from our Hyderabad office. ${v.rule || 'Document checklist, form checks and appointment guidance for Indian passport holders.'}`), ld: [crumbs(['Visa', '/visa'], [v.name, path])] }
  }
  if (seg[0] === 'when-to-go' && seg.length === 2) {
    const m = MONTHS.findIndex(x => x.toLowerCase() === seg[1]) + 1
    if (m) {
      const ds = c.destinations.filter(d => d.months.includes(m))
      return { path, title: `Best Places to Visit in ${MONTHS[m - 1]} | The Royal Tourism`, description: cut(`Where to go in ${MONTHS[m - 1]}: ${ds.slice(0, 7).map(d => d.name).join(', ')} and more, with trip lengths and starting prices from Hyderabad.`), ld: [crumbs(['When to go', '/when-to-go'], [MONTHS[m - 1], path]), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: ds.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: abs(url.dest(d)) })) }] }
    }
  }
  if (seg[0] === 'holidays' && seg[2] === 'destination') {
    const d = c.destinations.find(x => x.slug === seg[3] && x.kind === seg[1])
    if (d && seg.length === 4) {
      const p = fromPrice(c, d.slug)
      return { path, image: d.hero ? `/img/places/${d.hero}.webp` : undefined, title: `${d.name} Tour Packages from Hyderabad${p ? `, from ${inr(p)}` : ''}`, description: cut(`${d.name} packages from Hyderabad${p ? ` starting at ${inr(p)} per person` : ''}. Best time: ${monthRange(d.months)}. Ideal trip: ${d.daysMin}–${d.daysMax} days. Plan yours with The Royal Tourism.`), ld: [crumbs([d.kind === 'domestic' ? 'India' : 'International', `/holidays/${d.kind}`], [d.name, path]), { '@context': 'https://schema.org', '@type': 'TouristDestination', name: d.name, description: d.about, url: abs(path), includesAttraction: d.see.map(x => ({ '@type': 'TouristAttraction', name: x.name })) }, faq(faqFor(c, d))] }
    }
    const p = d && seg[4] === 'package' && seg.length === 6 && packsFor(c, d.slug).find(x => x.slug === seg[5])
    if (d && p) return { path, image: /[/:]/.test(p.photo) ? p.photo : `/img/places/${p.photo}.webp`, title: cut(`${p.name}${p.days ? `: ${p.nights}N/${p.days}D` : ''} from ${inr(p.price)} | The Royal Tourism`, 70), description: cut(`${p.name}${p.days ? `, ${duration(p)}` : ''}, from ${inr(p.price)} per person. Best months: ${monthRange(d.months)}. Change hotels, days or stops before you book.`), ld: [crumbs([d.kind === 'domestic' ? 'India' : 'International', `/holidays/${d.kind}`], [d.name, url.dest(d)], [p.name, path]), { '@context': 'https://schema.org', '@type': 'TouristTrip', name: p.name, description: d.about, url: abs(path), provider: { '@id': abs('/#agency') }, offers: { '@type': 'Offer', price: p.price, priceCurrency: 'INR', url: abs(path) }, ...(p.itinerary.length ? { itinerary: { '@type': 'ItemList', itemListElement: p.itinerary.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.title })) } } : {}) }] }
  }
  if (seg[0] === 'blogs' && seg.length === 2) {
    const p = c.posts.find(x => x.slug === seg[1])
    if (p) return { path, image: /[/:]/.test(p.cover) ? p.cover : `/img/${p.coverDir ?? 'places'}/${p.cover}.webp`, title: p.title.length > 48 ? p.title : `${p.title} | The Royal Tourism`, description: cut(p.description), ld: [crumbs(['Blog', '/blogs'], [p.title, path]), { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, author: { '@type': 'Organization', name: p.author }, publisher: { '@id': abs('/#agency') }, mainEntityOfPage: abs(path) }] }
  }
  return { path, title: 'Page not found | The Royal Tourism', description: '', noindex: true, status: 404, ld: [] }
}

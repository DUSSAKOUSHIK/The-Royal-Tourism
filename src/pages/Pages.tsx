import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Rich } from '../components/kit'
import { Crumbs, Enquiry, Faq, PageHead, Paras, Stats } from '../components/bits'
import { GalleryGrid } from '../components/Gallery'
import { api } from '../lib/api'
import { type Post, asset, telOf, url, useBiz, useContent } from '../lib/content'
import { visaSlug } from '../lib/seo'

const List = ({ items }: { items: { name: string; text: string }[] }) => <dl className="terms">{items.map(x => <div key={x.name}><dt>{x.name}</dt><dd>{x.text}</dd></div>)}</dl>
const Steps = ({ items }: { items: string[] }) => <ol className="steps">{items.map(x => <li key={x}>{x}</li>)}</ol>

export const NotFound = () => (
  <><PageHead title="That page is not here"><p className="lead">The link may be old. Try one of these, or call us on {useBiz().phone}.</p><p className="head-cta"><Link className="btn" to="/holidays/domestic">India packages</Link><Link to="/holidays/international">International packages</Link></p></PageHead></>
)

export const Corporate = () => {
  const p = useContent().site.corporate
  return <><Crumbs items={[['Corporate']]} /><PageHead title={p.title} video="/video/festive.mp4" poster="img/video/festive.webp"><Paras text={p.intro} lead /></PageHead>
    <section className="wrap split"><h2>{p.servicesTitle}</h2><List items={p.services} /></section>
    <section className="band"><div className="wrap split"><h2>{p.stepsTitle}</h2><Steps items={p.steps} /></div></section>
    <Enquiry title="Plan a team trip" topic="Corporate tour" /></>
}

export const Visa = () => {
  const p = useContent().site.visa
  return <><Crumbs items={[['Visa']]} /><PageHead title={p.title} video="/video/sky.mp4" poster="img/video/sky.webp"><Paras text={p.intro} lead /></PageHead>
    <section className="wrap countries"><h2>{p.countriesTitle}</h2><ul>{p.countries.map(v => <li key={v.name}><Link to={`/visa/${visaSlug(v.name)}`}>{v.name}</Link></li>)}</ul></section>
    <section className="wrap split"><h2>{p.helpTitle}</h2><List items={p.help} /></section>
    <section className="band"><div className="wrap split"><h2>{p.documentsTitle}</h2><ul className="ticks">{p.documents.map(x => <li key={x}>{x}</li>)}</ul></div></section>
    <Faq title="Visa questions" items={p.questions} /><Enquiry title="Ask about a visa" topic="Visa" /></>
}

export const VisaCountry = () => {
  const { country } = useParams(), c = useContent(), p = c.site.visa, v = p.countries.find(x => visaSlug(x.name) === country)
  if (!v) return <NotFound />
  const d = c.destinations.find(x => x.slug === v.destination), docs = v.documents.length ? v.documents : p.documents
  const facts = ([['Current rule', v.rule], ['Processing time', v.processing], ['Fee', v.fee]] as const).filter(x => x[1])
  return <><Crumbs items={[['Visa', '/visa'], [v.name]]} /><PageHead title={`${v.name} visa help`} photo={d?.hero} alt={d?.name}>
      <p className="lead">{v.rule || `Tell us your dates and who is travelling. We check the current rule, fee and processing time for ${v.name} with the official source, then send you a checklist.`}</p></PageHead>
    {facts.length > 1 && <section className="facts"><dl className="wrap">{facts.slice(1).map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}{v.checkedOn && <div><dt>Last checked</dt><dd>{v.checkedOn}</dd></div>}</dl></section>}
    <section className="wrap split"><h2>{v.documents.length ? 'Documents you need' : p.documentsTitle}</h2><div><ul className="ticks">{docs.map(x => <li key={x}>{x}</li>)}</ul>{v.officialLink && <p className="official"><a href={v.officialLink} target="_blank" rel="noopener">Check the official source</a></p>}</div></section>
    {d && <p className="wrap near-trip"><Link to={url.dest(d)}>See {d.name} packages</Link></p>}
    <Enquiry key={v.name} title={`Ask about a ${v.name} visa`} dest={d?.name} topic={`Visa: ${v.name}`} /></>
}

export const Flights = () => {
  const p = useContent().site.flights
  return <><Crumbs items={[['Flights']]} /><PageHead title={p.title} video="/video/sky.mp4" poster="img/video/sky.webp"><Paras text={p.intro} lead /></PageHead><section className="wrap split"><h2>{p.helpTitle}</h2><List items={p.help} /></section><Enquiry title="Send your route" topic="Flights" /></>
}

export const Shoot = () => {
  const { shoot: p, home } = useContent().site
  return <><Crumbs items={[['Post-wedding shoot']]} />
    <PageHead title={p.title} video={home.shootVideoLink} poster={home.shootPosterPhoto}><Paras text={p.intro} lead /></PageHead>
    <section className="wrap shoot-photos"><img src={asset(p.photoLeft)} width="589" height="760" alt="A couple photographed on holiday" /><img src={asset(p.photoRight)} width="589" height="760" alt="A couple photographed on the water" /></section>
    <section className="wrap split"><h2>{p.stepsTitle}</h2><Steps items={p.steps} /></section>
    <section className="band"><div className="wrap split"><h2>{p.placesTitle}</h2><List items={p.places} /></div></section>
    <Faq title="Shoot questions" items={p.questions} /><Enquiry title="Plan a shoot into your trip" topic="Post-wedding shoot" /></>
}

export const GiftCards = () => {
  const p = useContent().site.giftcards
  return <><Crumbs items={[['Gift cards']]} /><PageHead title={p.title}><Paras text={p.intro} lead /></PageHead>
    <ul className="wrap cards">{p.cards.map(x => <li key={x.name}><img src={asset('brand/shield.webp')} width="232" height="256" alt="" loading="lazy" /><div><h2>{x.name}</h2><p>{x.text}</p></div></li>)}</ul><Enquiry title="Order a gift card" topic="Gift card" /></>
}

export const GalleryPage = () => { const l = useContent().site.lists; return <><Crumbs items={[['Gallery']]} /><PageHead title={l.galleryTitle}><Paras text={l.galleryIntro} lead /></PageHead><GalleryGrid filter /><Enquiry /></> }

export const About = () => {
  const { about: p, reviews, home } = useContent().site
  return <><Crumbs items={[['About us']]} />
    <section className="wrap story top-story"><img className="shield-cut" src={asset(p.founderPhoto)} width="374" height="381" alt={p.founderName} /><div><h1><Rich t={p.title} /></h1><Paras text={p.text} lead /><Stats items={home.stats} /><p><strong>{p.founderName}</strong><br />{p.founderRole}</p></div></section>
    <section className="band"><div className="wrap"><h2>{p.teamTitle}</h2><ul className="team">{p.team.map(m => <li key={m.name}>{m.photo && <img src={asset(m.photo)} width="400" height="400" loading="lazy" alt="" />}<h3>{m.name}</h3><p>{m.role}</p>{m.text && <p>{m.text}</p>}</li>)}</ul></div></section>
    {p.work.length > 0 && <section className="wrap work"><div className="sec-head"><h2>{p.workTitle}</h2><p>{p.workText} <Link to="/gallery">See the full gallery</Link></p></div><ul>{p.work.map(w => <li key={w.title}>{w.photo && <span className="ph"><img src={asset(/[/:]/.test(w.photo) ? w.photo : `img/places/${w.photo}.webp`)} loading="lazy" width="760" height="570" alt="" /></span>}<h3>{w.title}</h3><p>{w.text}</p>{w.by && <p>Planned by {w.by}</p>}</li>)}</ul></section>}
    <section className="wrap reviews about-praise"><h2><Rich t={home.reviewsTitle} /></h2><div className="review-row">{reviews.reviews.map(r => <figure key={r.name}><blockquote>{r.text}</blockquote><figcaption>{r.name}</figcaption></figure>)}</div></section><Enquiry /></>
}

export const Contact = () => {
  const { contact: k, lists: l } = useContent().site
  return <><Crumbs items={[['Contact']]} /><PageHead title={l.contactTitle}><Paras text={l.contactIntro} lead /></PageHead>
    <ul className="wrap offices">{k.offices.map((o, i) => <li key={o.city}><h2>{o.city}</h2><address>{o.street}<br />{o.region} {o.zip}<br /><a href={telOf(o.phone)}>{o.phone}</a><br /><a href={`mailto:${o.email}`}>{o.email}</a></address>{i === 0 && k.mapLink && <a href={k.mapLink} target="_blank" rel="noopener">Open in Google Maps</a>}</li>)}</ul><Enquiry title="Send us a message" /></>
}

const cover = (p: Post) => asset(/[/:]/.test(p.cover) ? p.cover : `img/${p.coverDir ?? 'places'}/${p.cover}.webp`)
const day = (s: string) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export const Blog = () => {
  const c = useContent()
  return <><Crumbs items={[['Blog']]} /><PageHead title={c.site.lists.blogTitle} /><ul className="wrap posts all">{c.posts.map(p => <li key={p.slug}><Link to={`/blogs/${p.slug}`}><span className="ph"><img src={cover(p)} width="776" height="576" loading="lazy" alt="" /></span><h2>{p.title}</h2><p>{p.description}</p></Link></li>)}</ul></>
}

/** Admin text to elements. Plain text only: ## headings, - lists, blank-line paragraphs, [label](link). Never raw HTML. */
const inline = (s: string) => s.split(/(\[[^\]]+\]\([^)\s]+\))/).map((x, i) => {
  const m = x.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
  if (!m) return x
  return m[2].startsWith('/') && !m[2].startsWith('//') ? <Link key={i} to={m[2]}>{m[1]}</Link> : /^https?:\/\//.test(m[2]) ? <a key={i} href={m[2]} rel="noopener" target="_blank">{m[1]}</a> : m[1]
})
export const Prose = ({ text }: { text: string }) => <>{text.replace(/\r/g, '').split(/\n{2,}/).map((b, i) => {
  const L = b.trim().split('\n')
  if (b.trim().startsWith('## ') && L.length === 1) return <h2 key={i}>{b.trim().slice(3)}</h2>
  if (L.every(l => l.startsWith('- '))) return <ul key={i}>{L.map(l => <li key={l}>{inline(l.slice(2))}</li>)}</ul>
  return b.trim() ? <p key={i}>{inline(b)}</p> : null
})}</>

export const BlogPost = () => {
  const { slug } = useParams(), c = useContent(), p = c.posts.find(x => x.slug === slug), d = c.destinations.find(x => x.slug === p?.destination)
  const [body, setBody] = useState(p?.body ?? '')
  useEffect(() => { if (p?.body !== undefined) setBody(p.body); else if (p) api.postBody(p.slug).then(setBody).catch(() => setBody('This article could not load. Refresh the page to try again.')) }, [p])
  if (!p) return <NotFound />
  return (
    <><Crumbs items={[['Blog', '/blogs'], [p.title]]} />
      <article className="wrap article"><header><h1>{p.title}</h1><p>{p.author}, {day(p.date)}</p></header><img src={cover(p)} width="776" height="576" alt="" /><div className="prose"><Prose text={body} />{d && <p><Link className="btn" to={url.dest(d)}>See {d.name} trips</Link></p>}</div></article><Enquiry dest={d?.name} /></>
  )
}

export const Privacy = () => {
  const p = useContent().site.privacy
  return <><Crumbs items={[['Privacy policy']]} /><PageHead title={p.title}>{p.updated && <p>Last updated {p.updated}</p>}</PageHead><div className="wrap prose legal"><Prose text={p.body} /></div></>
}

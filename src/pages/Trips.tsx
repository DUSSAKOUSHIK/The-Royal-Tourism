import { Link, useParams } from 'react-router-dom'
import { Crumbs, DestGrid, Enquiry, Faq, Img, PackRow, PageHead } from '../components/bits'
import { type Content, MONTHS, duration, faqFor, fromPrice, inr, monthRange, packsFor, url, useBiz, useContent } from '../lib/content'
import { NotFound } from './Pages'

const rows = (c: Content, ok: (d: Content['destinations'][number]) => boolean) =>
  c.destinations.filter(ok).flatMap(d => packsFor(c, d.slug).map(p => ({ p, d })))

export const Kind = ({ kind }: { kind: 'domestic' | 'international' }) => {
  const c = useContent(), ds = c.destinations.filter(d => d.kind === kind), list = rows(c, d => d.kind === kind), india = kind === 'domestic', t = c.site.lists
  const low = Math.min(...list.map(x => x.p.price))
  return (
    <>
      <Crumbs items={[[india ? 'India' : 'International']]} />
      <PageHead title={india ? t.indiaTitle : t.internationalTitle} photo={india ? 'w-himachal-pradesh' : undefined} video={india ? undefined : '/video/sky.mp4'} poster={india ? undefined : 'img/video/sky.webp'}>
        <p>{india ? t.indiaIntro : t.internationalIntro} {list.length > 0 && `${list.length} packages, starting at ${inr(low)} per person.`}</p>
      </PageHead>
      <div className="wrap"><DestGrid items={ds} /></div>
      <section className="wrap packs-home"><div className="sec-head"><h2>{india ? 'All India packages' : 'All international packages'}</h2></div><ul className="packs">{list.map(x => <PackRow key={x.p.slug} {...x} />)}</ul></section>
      <Enquiry />
    </>
  )
}

export const DestinationPage = () => {
  const { kind, slug } = useParams(), c = useContent(), biz = useBiz(), d = c.destinations.find(x => x.slug === slug && x.kind === kind)
  if (!d) return <NotFound />
  const packs = packsFor(c, d.slug), p = fromPrice(c, d.slug), review = c.site.reviews.reviews.find(r => r.destination === d.slug)
  const near = c.destinations.filter(x => x.kind === d.kind && x.slug !== d.slug && x.interests.some(i => d.interests.includes(i)) && x.hero).slice(0, 3)
  return (
    <>
      <Crumbs items={[[d.kind === 'domestic' ? 'India' : 'International', `/holidays/${d.kind}`], [d.name]]} />
      <PageHead title={`*${d.name}* tour packages from Hyderabad`} photo={d.hero} alt={d.name} video={d.videoLink || undefined}>
        <p className="lead">{d.about}</p>
        <p className="head-cta"><a className="btn" href="#enquire" onClick={e => { e.preventDefault(); document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth' }) }}>Plan my {d.name} trip</a><a href={biz.wa(`Hi Royal Tourism, I would like to plan a trip to ${d.name}.`)} target="_blank" rel="noopener">Ask on WhatsApp</a></p>
      </PageHead>
      <section className="facts"><dl className="wrap">
        <div><dt>Best months</dt><dd>{monthRange(d.months)}</dd></div><div><dt>Trip length</dt><dd>{d.daysMin} to {d.daysMax} days</dd></div>
        <div><dt>Getting there</dt><dd>{d.gateway}</dd></div><div><dt>Price</dt><dd>{p ? `From ${inr(p)} per person` : 'On request'}</dd></div>
      </dl>
        <ol className="wrap year" aria-label={`Best months for ${d.name}`}>{MONTHS.map((m, i) => <li key={m} className={d.months.includes(i + 1) ? 'good' : ''}><Link to={url.month(i + 1)}><abbr title={m}>{m.slice(0, 3)}</abbr><span className="sr">{d.months.includes(i + 1) ? ' good time' : ' off season'}</span></Link></li>)}</ol>
      </section>
      {packs.length > 0 ? <section className="wrap packs-home"><div className="sec-head"><h2>{d.name} packages</h2><p>Prices are per person. Change the hotels, days or route and we reprice it.</p></div>
        <ul className="packs">{packs.map(x => <PackRow key={x.slug} p={x} d={d} />)}</ul></section>
        : <section className="wrap custom"><div><h2>Your {d.name} trip, written for you</h2><p>There is no fixed {d.name} package, because most people want their own dates, hotels and pace. Tell us when you want to go and who is coming. We send back a day-by-day plan and a written price, usually the same day.</p></div>
          <p className="head-cta"><a className="btn" href="#enquire" onClick={e => { e.preventDefault(); document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth' }) }}>Ask for a {d.name} plan</a><a href={biz.wa(`Hi Royal Tourism, I would like a plan for ${d.name}.`)} target="_blank" rel="noopener">Ask on WhatsApp</a></p></section>}
      {d.see.length > 0 && <section className="wrap see"><h2>What to see in {d.name}</h2><ul>{[...d.see].sort((a, b) => +!a.photo - +!b.photo).map(s => <li key={s.name} className={s.photo ? '' : 'no-photo'}>{s.photo && <span className="ph"><Img id={s.photo} alt={s.name} /></span>}<h3>{s.name}</h3><p>{s.text}</p></li>)}</ul></section>}
      <section className="wrap do">{d.do.length > 0 && <div><h2>Things to do</h2><dl>{d.do.map(x => <div key={x.name}><dt>{x.name}</dt><dd>{x.text}</dd></div>)}</dl></div>}<div className="eat"><h2>What to eat</h2><p>{d.eat}</p>{review && <figure><blockquote>{review.text}</blockquote><figcaption>{review.name}</figcaption></figure>}</div></section>
      <Faq title={`${d.name} trip questions`} items={faqFor(c, d)} />
      {near.length > 0 && <section className="wrap near"><h2>You might also like</h2><DestGrid items={near} h="h3" /></section>}
      <Enquiry key={d.slug} title={`Plan your ${d.name} trip`} dest={d.name} />
    </>
  )
}

export const PackagePage = () => {
  const { kind, slug, pack } = useParams(), c = useContent(), biz = useBiz()
  const d = c.destinations.find(x => x.slug === slug && x.kind === kind), p = d && packsFor(c, d.slug).find(x => x.slug === pack)
  if (!d || !p) return <NotFound />
  const others = packsFor(c, d.slug).filter(x => x.slug !== p.slug)
  return (
    <>
      <Crumbs items={[[d.kind === 'domestic' ? 'India' : 'International', `/holidays/${d.kind}`], [d.name, url.dest(d)], [p.name]]} />
      <PageHead title={p.name} photo={d.hero && d.hero.startsWith('w-') ? d.hero : p.photo} alt={d.name} video={d.hero?.startsWith('w-') ? d.videoLink || undefined : undefined}>
        <p className="lead">{duration(p)} in {d.name}</p>
        <p className="price big"><span>from</span> {inr(p.price)}<small>per person. EMI available.</small></p>
        <p className="head-cta"><a className="btn" href={biz.wa(`Hi Royal Tourism, I am interested in the ${p.name} package (${duration(p)}, from ${inr(p.price)}).`)} target="_blank" rel="noopener">Ask about this trip</a><a href={biz.tel}>Call {biz.phone}</a></p>
      </PageHead>
      <section className="wrap plan">
        <div>{p.itinerary.length ? <><h2>Day by day</h2><ol className="days">{p.itinerary.map((x, i) => <li key={x.title}><span>Day {i + 1}</span><div><h3>{x.title}</h3><p>{x.text}</p></div></li>)}</ol></>
          : <><h2>What you could do</h2><p>We write the day-by-day plan with you, so it fits your flights and your pace. These are the usual favourites.</p><dl>{[...d.see, ...d.do].slice(0, 6).map(x => <div key={x.name}><dt>{x.name}</dt><dd>{x.text}</dd></div>)}</dl></>}</div>
        <aside>{p.inclusions.length > 0 ? <><h2>Included</h2><ul>{p.inclusions.map(x => <li key={x}>{x}</li>)}</ul><h2>Not included</h2><ul>{p.exclusions.map(x => <li key={x}>{x}</li>)}</ul></> : <><h2>What the price covers</h2><p>Hotels, transfers, meals and tickets depend on the version you choose. We list every inclusion in your written quote before you pay anything.</p></>}
          <h2>Best months</h2><p>{monthRange(d.months)}</p></aside>
      </section>
      {others.length > 0 && <section className="wrap packs-home"><div className="sec-head"><h2>Other {d.name} packages</h2></div><ul className="packs">{others.map(x => <PackRow key={x.slug} p={x} d={d} />)}</ul></section>}
      <Enquiry key={p.slug} title="Get a written quote" dest={d.name} topic={p.name} />
    </>
  )
}

export const Theme = ({ kind }: { kind: 'honeymoon' | 'weekend' }) => {
  const c = useContent(), l = c.site.lists, honey = kind === 'honeymoon'
  const t = honey ? { title: l.honeymoonTitle, crumb: 'Honeymoons', photo: l.honeymoonPhoto, text: l.honeymoonIntro, tag: 'Couples' } : { title: l.weekendTitle, crumb: 'Weekend trips', photo: l.weekendPhoto, text: l.weekendIntro, tag: 'Weekend' }
  const ds = c.destinations.filter(d => d.interests.includes(t.tag)), list = rows(c, d => d.interests.includes(t.tag)).slice(0, 10)
  return (
    <>
      <Crumbs items={[[t.crumb]]} /><PageHead title={t.title} photo={t.photo}><p className="lead">{t.text}</p>{kind === 'honeymoon' && <p>Want photographs too? Add a <Link to="/post-wedding-shoot">post-wedding shoot</Link>.</p>}</PageHead>
      <div className="wrap"><DestGrid items={ds} /></div>
      <section className="wrap packs-home"><div className="sec-head"><h2>Packages that fit</h2></div><ul className="packs">{list.map(x => <PackRow key={x.p.slug} {...x} />)}</ul></section>
      <Enquiry topic={t.crumb} />
    </>
  )
}

export const Festivals = () => {
  const c = useContent(), f = c.site.festivals
  return (
    <><Crumbs items={[['Festival trips']]} /><PageHead title={f.title} photo={f.photo}><p className="lead">{f.intro}</p></PageHead>
      <section className="wrap fests">{f.festivals.map(x => <div key={x.name}><h2>{x.name}</h2><p>{x.text}</p><ul>{x.places.flatMap(y => c.destinations.filter(d => d.slug === y.destination)).map(d => <li key={d.slug}><Link to={url.dest(d)}>{d.name}</Link></li>)}</ul></div>)}</section>
      <Enquiry topic="Festival trip" /></>
  )
}

export const WhenToGo = () => {
  const c = useContent(), { month } = useParams(), m = MONTHS.findIndex(x => x.toLowerCase() === month) + 1
  if (month && !m) return <NotFound />
  const links = <ul className="month-links">{MONTHS.map((x, i) => <li key={x}><Link to={url.month(i + 1)} aria-current={i + 1 === m ? 'page' : undefined}>{x}</Link></li>)}</ul>
  if (!m) return (
    <><Crumbs items={[['When to go']]} /><PageHead title={c.site.lists.whenTitle}><p className="lead">{c.site.lists.whenIntro}</p></PageHead>
      <div className="wrap chart">{links}<div className="scroll"><table><caption className="sr">Best months by destination</caption><thead><tr><th scope="col">Destination</th>{MONTHS.map(x => <th scope="col" key={x}><abbr title={x}>{x[0]}</abbr></th>)}</tr></thead>
        <tbody>{c.destinations.map(d => <tr key={d.slug}><th scope="row"><Link to={url.dest(d)}>{d.name}</Link></th>{MONTHS.map((x, i) => <td key={x} className={d.months.includes(i + 1) ? 'good' : ''}><span className="sr">{d.months.includes(i + 1) ? 'Good' : 'Off season'}</span></td>)}</tr>)}</tbody></table></div></div><Enquiry /></>
  )
  const good = c.destinations.filter(d => d.months.includes(m))
  return (
    <><Crumbs items={[['When to go', '/when-to-go'], [MONTHS[m - 1]]]} /><PageHead title={`Best places to visit in *${MONTHS[m - 1]}*`}><p className="lead">{good.length} places we would happily send you to in {MONTHS[m - 1]}, {good.filter(d => d.kind === 'domestic').length} in India and {good.filter(d => d.kind === 'international').length} abroad.</p></PageHead>
      <div className="wrap"><DestGrid items={good} /><h2 className="other">Another month</h2>{links}</div><Enquiry title={`Plan a ${MONTHS[m - 1]} trip`} /></>
  )
}

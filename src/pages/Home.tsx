import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Crest } from '../components/Crest'
import { Enquiry, Faq, Img, PackRow, Paras } from '../components/bits'
import { GalleryRows } from '../components/Gallery'
import { BgVideo, Go, Head, Icon, Rail, Rich, Skyline, mayPlay } from '../components/kit'
import { type Content, type Destination, MONTHS, SEASON_KEYS, type Season, asset, fromPrice, inr, place, seasonOf, url, useBiz, useContent } from '../lib/content'

const pic = (p: string) => (/[/:]/.test(p) ? asset(p) : place(p))

const Finder = () => {
  const c = useContent(), nav = useNavigate(), [d, setD] = useState(''), [m, setM] = useState('')
  const go = () => { const x = c.destinations.find(y => y.slug === d); nav(x ? url.dest(x) : m ? url.month(+m) : '/when-to-go') }
  return (
    <form className="finder" onSubmit={e => { e.preventDefault(); go() }}>
      <label><span><Icon n="holidays" />Where to</span><select id="f-where" value={d} onChange={e => setD(e.target.value)}><option value="">Anywhere</option>
        {(['domestic', 'international'] as const).map(k => <optgroup key={k} label={k === 'domestic' ? 'India' : 'Abroad'}>{c.destinations.filter(x => x.kind === k).map(x => <option key={x.slug} value={x.slug}>{x.name}</option>)}</optgroup>)}</select></label>
      <label><span><Icon n="visa" />When</span><select id="f-when" value={m} onChange={e => setM(e.target.value)}><option value="">Any month</option>{MONTHS.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}</select></label>
      <button className="btn">Find my trip</button>
    </form>
  )
}

/** Opens on the flight, then moves through the seasons. Picking a season holds it there. */
const Hero = ({ season, setSeason }: { season: Season; setSeason: (s: Season) => void }) => {
  const c = useContent(), { home: h, seasons } = c.site
  const [scene, setScene] = useState<Season | 'open'>('open'), [run, setRun] = useState(false), [met, setMet] = useState<string[]>(['open'])
  const order: (Season | 'open')[] = ['open', ...SEASON_KEYS]
  const show = (s: Season | 'open') => { setScene(s); setMet(x => (x.includes(s) ? x : [...x, s])); if (s !== 'open') setSeason(s) }
  useEffect(() => setRun(mayPlay()), [])
  useEffect(() => {
    if (!run) return
    const i = order.indexOf(scene), next = scene === 'open' ? season : order[(i + 1) % order.length]
    const warm = setTimeout(() => setMet(x => (x.includes(next) ? x : [...x, next])), 4200), t = setTimeout(() => show(next), 7000)
    return () => { clearTimeout(warm); clearTimeout(t) }
  }, [scene, run])
  const picks = scene === 'open' ? [] : seasons[scene].picks.flatMap(p => c.destinations.filter(d => d.slug === p.destination))
  return (
    <section className="hero">
      <div className="hero-bg">
        {met.map(s => <BgVideo key={s} eager={s === 'open'} on={s === scene} src={s === 'open' ? h.heroVideoLink : seasons[s as Season].videoLink} poster={s === 'open' ? h.heroPosterPhoto : seasons[s as Season].posterPhoto} />)}
      </div>
      <div className="wrap hero-in">
        <div className="hero-text">
          <h1><Rich t={h.title} /><small>{h.titleLine}</small></h1>
          <p>{h.intro}</p>
          <Go href="#enquire">Plan my trip</Go>
        </div>
        <div className="hero-foot">
          <div className="scenes" role="group" aria-label="Season">
            {SEASON_KEYS.map(s => <button type="button" key={s} aria-pressed={s === scene} className={run && s === scene ? 'is-run' : ''} onClick={() => { show(s); setRun(false) }}>{seasons[s].label}</button>)}
          </div>
          {picks.length > 0 && <p className="hero-picks" key={scene}><span>Good in {seasons[scene as Season].label.toLowerCase()}</span>{picks.map(d => <Link key={d.slug} to={url.dest(d)}>{d.name}</Link>)}</p>}
        </div>
      </div>
    </section>
  )
}

const World = () => {
  const c = useContent(), h = c.site.home
  return (
    <section className="wrap block">
      <Head title={h.worldTitle} text={h.worldText} />
      <Rail label="International destinations">
        {c.destinations.filter(d => d.kind === 'international').map(d => { const p = fromPrice(c, d.slug); return (
          <li key={d.slug} className="trip"><Link to={url.dest(d)}>
            <span className="ph">{d.hero && <Img id={d.hero} alt="" sizes="(min-width: 1000px) 320px, 74vw" />}</span>
            <strong>{d.name}</strong>
            <span className="tag"><span>{p ? <><small>from</small> {inr(p)}</> : 'Price on request'}</span><b>See trips</b></span>
          </Link></li>) })}
      </Rail>
      <p className="all"><Go quiet to="/holidays/international">All international trips</Go></p>
    </section>
  )
}

const days = (d: Destination) => `${d.daysMin} to ${d.daysMax} days`
/** One large photo that changes every few seconds, and eight that stay. */
const India = () => {
  const c = useContent(), h = c.site.home, all = c.destinations.filter(d => d.kind === 'domestic'), withPhoto = all.filter(d => d.hero)
  const first = seasonOf(c.month, c.site), lead = c.site.seasons[first].picks.map(p => p.destination)
  const small = withPhoto.filter(d => !lead.includes(d.slug)).slice(0, 8), big = withPhoto.filter(d => !small.includes(d)).slice(0, 6)
  const [at, setAt] = useState(0), [met, setMet] = useState(1), [hold, setHold] = useState(false)
  useEffect(() => { if (hold || !mayPlay() || big.length < 2) return; const t = setTimeout(() => { setAt((at + 1) % big.length); setMet(Math.max(met, Math.min(big.length, at + 3))) }, 4200); return () => clearTimeout(t) }, [at, hold])
  const now = big[at] ?? big[0]
  return (
    <section className="wrap block">
      <Head title={h.indiaTitle} text={h.indiaText} />
      <ul className="mosaic" data-show="stagger">
        {now && <li className="is-big" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
          <Link to={url.dest(now)} aria-label={`${now.name}, ${days(now)}`}>{big.slice(0, Math.max(met, at + 1)).map((d, i) => <span key={d.slug} className={i === at ? 'slide is-on' : 'slide'}><Img id={d.hero!} alt="" sizes="(min-width: 900px) 520px, 94vw" /></span>)}
            <span className="cap"><strong className="script" key={now.slug}>{now.name}</strong><span>{days(now)}{fromPrice(c, now.slug) ? `, from ${inr(fromPrice(c, now.slug)!)}` : ''}</span></span></Link>
        </li>}
        {small.map(d => <li key={d.slug}><Link to={url.dest(d)}><Img id={d.hero!} alt="" sizes="(min-width: 900px) 240px, 46vw" /><span className="cap"><strong>{d.name}</strong><span>{days(d)}</span></span></Link></li>)}
      </ul>
      <p className="all"><Go quiet to="/holidays/domestic">See all {all.length} places in India</Go><Go quiet to="/when-to-go">Pick by month</Go></p>
    </section>
  )
}

const Reviews = () => {
  const { home: h, reviews } = useContent().site
  return (
    <section className="praise">
      <div className="wrap"><Head left title={h.reviewsTitle} text={h.reviewsText} />
        <Rail label="Reviews">{reviews.reviews.map(r => <li key={r.name}><figure><blockquote>{r.text}</blockquote><figcaption><i aria-hidden="true">{r.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</i>{r.name}</figcaption></figure></li>)}</Rail>
      </div>
    </section>
  )
}

const packsOf = (c: Content) => c.site.home.featured.flatMap(f => { const p = c.packages.find(x => x.slug === f.package), d = p && c.destinations.find(x => x.slug === p.destination); return p && d ? [{ p, d }] : [] })

export const Home = () => {
  const c = useContent(), biz = useBiz(), { home: h, about, shoot } = c.site
  const [season, setSeason] = useState<Season>(c.season && c.season !== 'auto' ? c.season : seasonOf(c.month, c.site))
  return (
    <>
      <Hero season={season} setSeason={setSeason} />
      <div className="wrap dock">
        <Finder />
        <ul>{h.trust.map(t => <li key={t.title}><strong>{t.title}</strong><span>{t.text}</span></li>)}</ul>
      </div>
      <World />
      <India />

      <section className="why"><div className="wrap">
        <div><Head left title={h.whyTitle} />
          <ul data-show="stagger">{h.why.map(w => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p></li>)}</ul></div>
        <div className="why-crest"><Crest season={season} />
          <a className="chip k1" href={biz.mapLink} target="_blank" rel="noopener"><b>4.9</b> on Google</a><Link className="chip k2" to="/when-to-go">Best for {c.site.seasons[season].label.toLowerCase()}</Link></div>
      </div></section>

      <section className="wrap block">
        <Head title={h.packagesTitle} text={h.packagesText} />
        <Rail label="Packages" className="packs-rail">{packsOf(c).map(x => <PackRow key={x.p.slug} {...x} />)}</Rail>
      </section>

      <section className="film">
        <BgVideo src={h.shootVideoLink} poster={h.shootPosterPhoto} />
        <div className="wrap"><div data-show="rise"><h2><Rich t={h.shootTitle} /></h2><Paras text={h.shootText} />
          <div className="film-foot"><Go to="/post-wedding-shoot">See how the shoot works</Go><span className="snaps" aria-hidden="true"><img src={asset(shoot.photoLeft)} width="589" height="760" loading="lazy" alt="" /><img src={asset(shoot.homePhotoRight)} width="591" height="760" loading="lazy" alt="" /></span></div></div></div>
      </section>

      <Reviews />

      <section className="corp"><div className="wrap">
        <div data-show="rise"><h2><Rich t={h.corporateTitle} /></h2><p>{h.corporateText}</p><p className="pair"><Link className="btn" to="/corporate-tour">Plan a team trip</Link><Link className="btn is-line" to="/corporate-tour">How it works</Link></p></div>
        <ul data-show="stagger">{h.corporatePhotos.slice(0, 5).map((x, i) => <li key={i}><img src={pic(x.photo)} loading="lazy" width="500" height="760" alt="" /></li>)}</ul>
      </div></section>

      <Skyline><Head title={h.numbersTitle} /><ul className="numbers">{h.stats.map(s => <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>)}</ul></Skyline>

      <section className="lens">
        <div className="wrap"><Head title={h.galleryTitle} text={h.galleryText} /></div>
        <GalleryRows />
        <p className="all"><Go quiet to="/gallery">Open the full gallery</Go></p>
      </section>

      <section className="wrap mouli">
        <img className="shield-cut" src={asset(about.founderPhoto)} width="374" height="381" loading="lazy" alt={about.founderName} />
        <div data-show="rise"><h2><Rich t={h.storyTitle} /></h2><Paras text={h.storyText} /><p><Go quiet to="/about-us">Meet the team and see their work</Go></p></div>
      </section>

      <section className="cruise">
        <Img id={h.cruisePhoto} alt="" sizes="100vw" />
        <svg className="wave" viewBox="0 0 2400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30q150-30 300 0t300 0 300 0 300 0 300 0 300 0 300 0 300 0V0H0Z" /></svg>
        <div className="wrap"><div data-show="rise"><h2><Rich t={h.cruiseTitle} /></h2><p>{h.cruiseText}</p><p className="pair"><Go href="#enquire">Ask about a cruise</Go>{h.cruiseLink && <Link to={h.cruiseLink}>Read: your first cruise</Link>}</p></div>
          <ul>{h.cruises.map(x => <li key={x.name}>{x.logoPhoto ? <img src={asset(x.logoPhoto)} loading="lazy" alt={x.name} /> : x.name}</li>)}</ul></div>
      </section>

      <section className="wrap block">
        <Head title={h.blogTitle}><p><Link to="/blogs">Read all</Link></p></Head>
        <ul className="posts" data-show="stagger">{c.posts.slice(0, 3).map(p => <li key={p.slug}><Link to={`/blogs/${p.slug}`}><span className="ph">{p.coverDir ? <img src={asset(`img/${p.coverDir}/${p.cover}.webp`)} width="776" height="576" loading="lazy" alt="" /> : <Img id={p.cover} alt="" sizes="(min-width: 900px) 400px, 92vw" />}</span><h3>{p.title}</h3><p>{p.description}</p></Link></li>)}</ul>
      </section>

      {h.partners.length > 0 && <section className="wrap with"><h2><Rich t={h.partnersTitle} /></h2><ul>{h.partners.map(x => <li key={x.name}>{x.logoPhoto ? <img src={asset(x.logoPhoto)} loading="lazy" alt={x.name} /> : x.name}</li>)}</ul></section>}
      <Faq items={h.questions} />
      <Enquiry />
    </>
  )
}

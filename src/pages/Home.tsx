import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Crest } from '../components/Crest'
import { Enquiry, Faq, Img, PackRow, Paras } from '../components/bits'
import { GalleryGrid } from '../components/Gallery'
import { type Destination, MONTHS, SEASON_KEYS, type Season, asset, seasonOf, url, useContent } from '../lib/content'

const Finder = () => {
  const c = useContent(), nav = useNavigate(), [d, setD] = useState(''), [m, setM] = useState('')
  const go = () => { const x = c.destinations.find(y => y.slug === d); nav(x ? url.dest(x) : m ? url.month(+m) : '/when-to-go') }
  return (
    <form className="finder" onSubmit={e => { e.preventDefault(); go() }}>
      <label>Where<select id="f-where" value={d} onChange={e => setD(e.target.value)}><option value="">Anywhere</option>
        {(['domestic', 'international'] as const).map(k => <optgroup key={k} label={k === 'domestic' ? 'India' : 'International'}>{c.destinations.filter(x => x.kind === k).map(x => <option key={x.slug} value={x.slug}>{x.name}</option>)}</optgroup>)}</select></label>
      <label>When<select id="f-when" value={m} onChange={e => setM(e.target.value)}><option value="">Any month</option>{MONTHS.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}</select></label>
      <button className="btn">Show trips</button>
    </form>
  )
}

const Index = () => {
  const c = useContent(), [on, setOn] = useState<Destination>(c.destinations.find(d => d.slug === 'royal-kerala') ?? c.destinations[0])
  return (
    <section className="index wrap">
      <div className="index-photo" aria-hidden="true">{on.hero && <Img key={on.slug} id={on.hero} alt="" sizes="420px" />}<p>{on.tagline}</p></div>
      {(['domestic', 'international'] as const).map(k => (
        <div key={k} className={`index-${k}`}><h2><Link to={`/holidays/${k}`}>{k === 'domestic' ? 'India' : 'The world'}</Link></h2>
          <ul>{c.destinations.filter(d => d.kind === k).map(d => <li key={d.slug}><Link to={url.dest(d)} onMouseEnter={() => d.hero && setOn(d)} onFocus={() => d.hero && setOn(d)}>{d.name}</Link></li>)}</ul></div>
      ))}
    </section>
  )
}

export const Home = () => {
  const c = useContent(), { home: h, seasons, shoot, about, reviews } = c.site
  const [season, setSeason] = useState<Season>(c.season && c.season !== 'auto' ? c.season : seasonOf(c.month, c.site))
  const now = c.destinations.filter(d => d.months.includes(c.month))
  const picks = h.featured.flatMap(f => {
    const p = c.packages.find(x => x.slug === f.package), d = p && c.destinations.find(x => x.slug === p.destination); return p && d ? [{ p, d }] : []
  })
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-text">
            <h1>{h.title}</h1>
            <p>{h.intro}</p>
            <Finder />
          </div>
          <div className="hero-crest">
            <div className="seasons" role="group" aria-label="Season">{SEASON_KEYS.map(s => <button type="button" key={s} aria-pressed={s === season} onClick={() => setSeason(s)}>{seasons[s].label}</button>)}</div>
            <Crest season={season} />
            <p className="season-line" aria-live="polite">{seasons[season].line}</p>
          </div>
        </div>
      </section>

      <Index />

      <section className="wrap packs-home">
        <div className="sec-head"><h2>{h.packagesTitle}</h2><p>{h.packagesText}</p></div>
        <ul className="packs">{picks.map(x => <PackRow key={x.p.slug} {...x} />)}</ul>
        <p className="more"><Link to="/holidays/domestic">All India packages</Link><Link to="/holidays/international">All international packages</Link></p>
      </section>

      <section className="shoot">
        <div className="wrap">
          <div className="shoot-photos">
            <img src={asset(shoot.photoLeft)} width="589" height="760" loading="lazy" alt="A couple photographed on holiday" />
            <img src={asset(shoot.homePhotoRight)} width="591" height="760" loading="lazy" alt="A couple photographed on an evening out" />
          </div>
          <div><h2>{h.shootTitle}</h2>
            <Paras text={h.shootText} />
            <p><Link className="btn" to="/post-wedding-shoot">See how it works</Link></p></div>
        </div>
      </section>

      <section className="gal-home">
        <div className="wrap sec-head"><h2>{h.galleryTitle}</h2><p>{h.galleryText} <Link to="/gallery">Open the full gallery</Link></p></div>
        <GalleryGrid limit={10} />
      </section>

      <section className="wrap story">
        <img className="shield-cut" src={asset(about.founderPhoto)} width="374" height="381" loading="lazy" alt={about.founderName} />
        <div><h2>{h.storyTitle}</h2>
          <Paras text={h.storyText} />
          <p><Link to="/about-us">Meet the team</Link></p></div>
      </section>

      <section className="wrap reviews">
        <div className="sec-head"><h2>{h.reviewsTitle}</h2><p>{h.reviewsText}</p></div>
        <div className="review-row">{reviews.reviews.slice(0, 3).map(r => <figure key={r.name}><blockquote>{r.text}</blockquote><figcaption>{r.name}</figcaption></figure>)}</div>
      </section>

      <section className="months">
        <div className="wrap">
          <h2>Good to go in {MONTHS[c.month - 1]}</h2>
          <ul className="now">{now.map(d => <li key={d.slug}><Link to={url.dest(d)}>{d.name}</Link></li>)}</ul>
          <p>Travelling another time?</p>
          <ul className="month-links">{MONTHS.map((m, i) => <li key={m}><Link to={url.month(i + 1)}>{m}</Link></li>)}</ul>
        </div>
      </section>

      <section className="wrap posts-home">
        <div className="sec-head"><h2>{h.blogTitle}</h2></div>
        <ul className="posts">{c.posts.slice(0, 3).map(p => <li key={p.slug}><Link to={`/blogs/${p.slug}`}><img src={p.coverDir ? asset(`img/${p.coverDir}/${p.cover}.webp`) : /[/:]/.test(p.cover) ? asset(p.cover) : asset(`img/places/${p.cover}.webp`)} width="776" height="576" loading="lazy" alt="" /><h3>{p.title}</h3><p>{p.description}</p></Link></li>)}</ul>
      </section>
      <Faq items={h.questions} />
      <section className="wrap partners"><h2>{h.partnersTitle}</h2><p>{h.partnersText}</p></section>
      <Enquiry />
    </>
  )
}

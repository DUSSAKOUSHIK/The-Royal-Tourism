import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { PREVIEW, asset, url, useBiz, useContent } from '../lib/content'
import { seoFor } from '../lib/seo'
import { api } from '../lib/api'

const Menu = ({ label, children, open, onOpen }: { label: string; children: ReactNode; open: boolean; onOpen: (o: boolean) => void }) => (
  <div className={`menu${open ? ' is-open' : ''}`} onMouseEnter={() => matchMedia('(hover: hover) and (min-width: 1000px)').matches && onOpen(true)} onMouseLeave={() => matchMedia('(hover: hover) and (min-width: 1000px)').matches && onOpen(false)}>
    <button type="button" aria-expanded={open} onClick={() => onOpen(!open)}>{label}<svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg></button>
    <div className="menu-panel">{children}</div>
  </div>
)

const Header = () => {
  const c = useContent(), biz = useBiz(), { top, more } = c.site.menu, { pathname } = useLocation()
  const [nav, setNav] = useState(false), [menu, setMenu] = useState<string | null>(null)
  useEffect(() => { setNav(false); setMenu(null) }, [pathname])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(null); setNav(false) } }
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [])
  const list = (kind: 'domestic' | 'international') => c.destinations.filter(d => d.kind === kind)
  return (
    <header className="top">
      <div className="wrap top-row">
        <Link to="/" className="logo" aria-label="The Royal Tourism, home"><img src={asset('brand/logo.webp')} width="640" height="316" alt="The Royal Tourism" /></Link>
        <button type="button" className="burger" aria-expanded={nav} aria-controls="nav" onClick={() => setNav(!nav)}>{nav ? 'Close' : 'Menu'}</button>
        <nav id="nav" className={nav ? 'is-open' : ''} aria-label="Main">
          <Menu label="Holidays" open={menu === 'h'} onOpen={o => setMenu(o ? 'h' : null)}>
            <div className="menu-holidays">
              {(['domestic', 'international'] as const).map(k => (
                <div key={k}><Link className="menu-head" to={`/holidays/${k}`}>{k === 'domestic' ? 'India' : 'International'}</Link>
                  <ul>{list(k).map(d => <li key={d.slug}><Link to={url.dest(d)}>{d.name}</Link></li>)}</ul></div>
              ))}
            </div>
          </Menu>
          {top.map(x => <NavLink key={x.label} to={x.link}>{x.label}</NavLink>)}
          <Menu label="More" open={menu === 'm'} onOpen={o => setMenu(o ? 'm' : null)}>
            <ul className="menu-more">{more.map(x => <li key={x.label}><Link to={x.link}><strong>{x.label}</strong><span>{x.note}</span></Link></li>)}</ul>
          </Menu>
          <a className="btn" href={biz.tel}>Call {biz.phone}</a>
        </nav>
      </div>
    </header>
  )
}

const Newsletter = () => {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | string>('idle'), [mail, setMail] = useState('')
  if (state === 'done') return <p role="status">{PREVIEW ? 'This is a preview, so nothing was saved. The live site will add you to the list.' : 'You are on the list. Write to us at any time to be taken off it.'}</p>
  return (
    <form className="news" onSubmit={e => { e.preventDefault(); setState('busy'); api.subscribe(mail).then(() => setState('done')).catch((x: Error) => setState(x.message)) }}>
      <label htmlFor="news-mail">Offers and guides by email</label>
      <div><input id="news-mail" type="email" required autoComplete="email" placeholder="you@example.com" value={mail} onChange={e => setMail(e.target.value)} /><button className="btn" disabled={state === 'busy'}>Subscribe</button></div>
      {!['idle', 'busy'].includes(state) && <p className="err" role="alert">{state}</p>}
      <small>We use your email only for this. See our <Link to="/privacy-policy">privacy policy</Link>.</small>
    </form>
  )
}

const Footer = () => {
  const c = useContent(), biz = useBiz(), hq = biz.offices[0], { top, more } = c.site.menu
  const col = (title: string, items: [string, string][]) => <div><h2>{title}</h2><ul>{items.map(([n, to]) => <li key={to}><Link to={to}>{n}</Link></li>)}</ul></div>
  return (
    <footer>
      <div className="wrap foot">
        <div className="foot-main">
          <img src={asset('brand/logo.webp')} width="640" height="316" alt="The Royal Tourism" loading="lazy" />
          <address>{hq && <>{hq.street}, {hq.city} {hq.zip}<br /></>}<a href={biz.tel}>{biz.phone}</a>{biz.phone2 && <>, <a href={biz.tel2}>{biz.phone2}</a></>}<br /><a href={`mailto:${biz.email}`}>{biz.email}</a></address>
          <Newsletter />
        </div>
        {col('India', c.destinations.filter(d => d.kind === 'domestic').slice(0, 10).map(d => [d.name, url.dest(d)]))}
        {col('International', c.destinations.filter(d => d.kind === 'international').map(d => [d.name, url.dest(d)]))}
        {col('Royal Tourism', [...[...top, ...more].map(x => [x.label, x.link] as [string, string]), ['Contact', '/contact-us'], ['Privacy policy', '/privacy-policy']])}
      </div>
      <div className="wrap foot-end"><p>© {new Date().getFullYear()} The Royal Tourism</p><ul>{([['Instagram', biz.instagramLink], ['Facebook', biz.facebookLink], ['YouTube', biz.youtubeLink]] as const).filter(x => x[1]).map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener">{n}</a></li>)}</ul></div>
    </footer>
  )
}

export const Layout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation(), c = useContent(), biz = useBiz(), main = useRef<HTMLElement>(null), first = useRef(true)
  useEffect(() => {
    document.title = seoFor(pathname, c).title
    if (first.current) { first.current = false; return }
    scrollTo(0, 0); main.current?.focus({ preventScroll: true })
  }, [pathname])
  const staff = pathname === '/admin'
  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
      {PREVIEW && <p className="preview-note">Design preview. Enquiries are not sent.</p>}
      <Header />
      <main id="main" ref={main} tabIndex={-1}>{children}</main>
      {!staff && <Footer />}
      {!staff && <a className="wa" href={biz.wa('Hi Royal Tourism, I would like help planning a trip.')} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 2a7 7 0 1 1-3.6 13l-.4-.2-2.2.6.6-2.1-.3-.4A7 7 0 0 1 12 5Zm-2.6 3.4c-.2 0-.5 0-.7.3-.3.3-.9.9-.9 2s.9 2.300 1 2.500c.2.2 1.800 2.800 4.400 3.800 2.100.8 2.600.600 3 .600.500 0 1.500-.600 1.700-1.200.2-.6.2-1.100.1-1.200l-.5-.3-1.700-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6 6 0 0 1-3-2.700c-.200-.300 0-.400.100-.600l.500-.600c.100-.200.1-.300 0-.500l-.8-1.900c-.2-.5-.400-.5-.6-.5h-.7Z" /></svg>
        <span>WhatsApp</span>
      </a>}
    </>
  )
}

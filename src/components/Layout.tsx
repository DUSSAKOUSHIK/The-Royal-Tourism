import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { PREVIEW, asset, url, useBiz, useContent } from '../lib/content'
import { seoFor } from '../lib/seo'
import { api } from '../lib/api'
import { Icon, iconFor, useShow } from './kit'

/** The small line above each menu name. Items not listed here show the name alone. */
const NOTES: Record<string, string> = { Holidays: 'Trips', Corporate: 'For teams', Visa: 'Paperwork', More: 'Explore', Flights: 'Fares' }
const Item = ({ label, icon }: { label: string; icon: string }) => <><Icon n={icon} />{NOTES[label] && <small>{NOTES[label]}</small>}<strong>{label}</strong></>

const WIDE = '(min-width: 1240px)', canHover = () => matchMedia(`(hover: hover) and ${WIDE}`).matches
const Menu = ({ label, icon, children, open, onOpen }: { label: string; icon: string; children: ReactNode; open: boolean; onOpen: (o: boolean) => void }) => (
  <div className={`menu${open ? ' is-open' : ''}`} onMouseEnter={() => canHover() && onOpen(true)} onMouseLeave={() => canHover() && onOpen(false)}>
    <button type="button" className="item" aria-expanded={open} onClick={() => onOpen(!open)}><Item label={label} icon={icon} /><svg className="tick" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg></button>
    <div className="menu-panel">{children}</div>
  </div>
)

/** A floating panel at the top of the page. After a short scroll it folds into the 3-line button, which is always there on small screens. */
const Header = () => {
  const c = useContent(), biz = useBiz(), { top, more } = c.site.menu, { key } = useLocation()
  const [nav, setNav] = useState(false), [menu, setMenu] = useState<string | null>(null), [small, setSmall] = useState(false)
  const box = useRef<HTMLElement>(null), burger = useRef<HTMLButtonElement>(null)
  const close = () => { setNav(false); setMenu(null) }
  useEffect(close, [key])
  useEffect(() => {
    const wide = matchMedia(WIDE); let was = false
    const scroll = () => {
      const now = scrollY > 40; if (now === was) return
      was = now; setSmall(now); if (wide.matches) close()
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const at = document.activeElement
      // Focus must not stay on a link that is about to be hidden.
      if (box.current?.contains(at)) (burger.current?.getAttribute('aria-expanded') === 'true' ? burger.current : at?.closest('.menu')?.querySelector('button'))?.focus()
      close()
    }
    scroll()
    addEventListener('scroll', scroll, { passive: true }); addEventListener('keydown', esc); wide.addEventListener('change', close)
    return () => { removeEventListener('scroll', scroll); removeEventListener('keydown', esc); wide.removeEventListener('change', close) }
  }, [])
  const list = (kind: 'domestic' | 'international') => c.destinations.filter(d => d.kind === kind)
  return (
    <header className={`top${small ? ' is-small' : ''}${nav ? ' is-open' : ''}`}>
      <div className="wrap top-row">
        <Link to="/" className="logo" aria-label="The Royal Tourism, home"><img src={asset('brand/logo.webp')} width="640" height="316" alt="" /><span><img src={asset('brand/shield.webp')} width="232" height="256" alt="" /></span></Link>
        <div className="bar">
          <span className="bar-bg" aria-hidden="true" />
          <button type="button" className="burger" ref={burger} aria-expanded={nav} aria-controls="nav" aria-label={nav ? 'Close the menu' : 'Open the menu'} onClick={() => { setNav(!nav); setMenu(null) }}><i /><i /><i /></button>
          <nav id="nav" ref={box} aria-label="Main">
            <Menu label="Holidays" icon="holidays" open={menu === 'h'} onOpen={o => setMenu(o ? 'h' : null)}>
              <div className="menu-holidays">
                {(['domestic', 'international'] as const).map(k => (
                  <div key={k}><Link className="menu-head" to={`/holidays/${k}`}>{k === 'domestic' ? 'India' : 'International'}</Link>
                    <ul>{list(k).map(d => <li key={d.slug}><Link to={url.dest(d)}>{d.name}</Link></li>)}</ul></div>
                ))}
              </div>
            </Menu>
            {top.map(x => <NavLink key={x.label} className="item" to={x.link}><Item label={x.label} icon={iconFor(x.link)} /></NavLink>)}
            <Menu label="More" icon="more" open={menu === 'm'} onOpen={o => setMenu(o ? 'm' : null)}>
              <ul className="menu-more">{more.map(x => <li key={x.label}><Link to={x.link}><strong>{x.label}</strong><span>{x.note}</span></Link></li>)}</ul>
            </Menu>
            <a className="btn top-call" href={biz.tel}><Icon n="phone" /><span>{biz.phone}</span></a>
          </nav>
        </div>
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
      <div className="foot-in">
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
      </div>
    </footer>
  )
}

const useBefore = typeof window === 'undefined' ? useEffect : useLayoutEffect

export const Layout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation(), c = useContent(), biz = useBiz(), main = useRef<HTMLElement>(null), first = useRef(true)
  const [moved, setMoved] = useState(false)
  useBefore(() => {
    document.title = seoFor(pathname, c).title
    if (first.current) { first.current = false; return }
    scrollTo(0, 0); main.current?.focus({ preventScroll: true }); setMoved(true)
  }, [pathname])
  const staff = pathname === '/admin'
  useShow(pathname)
  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
      {PREVIEW && <p className="preview-note">Design preview. Enquiries are not sent.</p>}
      <Header />
      <main id="main" ref={main} tabIndex={-1}><div key={pathname} className={moved ? 'page is-moved' : 'page'}>{children}</div></main>
      {!staff && <Footer />}
      {moved && <div className="flyby" key={`f${pathname}`} aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M2 14 30 2 20 30l-5-11L2 14Z" /></svg></div>}
      {!staff && <nav className="dockbar" aria-label="Quick links"><NavLink to="/" end><Icon n="home" />Home</NavLink><NavLink to="/holidays/domestic"><Icon n="holidays" />India</NavLink><NavLink to="/holidays/international"><Icon n="flights" />World</NavLink><a href={biz.tel}><Icon n="phone" />Call</a><a href={biz.wa('Hi Royal Tourism, I would like help planning a trip.')} target="_blank" rel="noopener"><Icon n="chat" />WhatsApp</a></nav>}
      {!staff && <a className="wa" href={biz.wa('Hi Royal Tourism, I would like help planning a trip.')} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 2a7 7 0 1 1-3.6 13l-.4-.2-2.2.6.6-2.1-.3-.4A7 7 0 0 1 12 5Zm-2.6 3.4c-.2 0-.5 0-.7.3-.3.3-.9.9-.9 2s.9 2.300 1 2.500c.2.2 1.800 2.800 4.400 3.800 2.100.8 2.600.600 3 .600.500 0 1.500-.600 1.700-1.200.2-.6.2-1.100.1-1.200l-.5-.3-1.700-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6 6 0 0 1-3-2.700c-.200-.300 0-.400.100-.600l.500-.600c.100-.200.1-.300 0-.500l-.8-1.900c-.2-.5-.400-.5-.6-.5h-.7Z" /></svg>
        <span>WhatsApp</span>
      </a>}
    </>
  )
}

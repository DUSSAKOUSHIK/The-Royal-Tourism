import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PREVIEW, asset } from '../lib/content'
import skyBack from '../art/skyline-back.svg'
import skyFront from '../art/skyline.svg'

/** Titles from the admin: a word in *stars* is set in the brush script. */
export const Rich = ({ t }: { t: string }) => <>{t.split(/\*([^*]+)\*/).map((x, i) => (i % 2 ? <span className="script" key={i}>{x}</span> : x))}</>
export const plain = (t: string) => t.replace(/\*/g, '')

export const Head = ({ title, text, children, left }: { title: string; text?: string; children?: ReactNode; left?: boolean }) => (
  <div className={left ? 'title is-left' : 'title'} data-show="title"><h2><Rich t={title} /></h2>{text && <p>{text}</p>}{children}</div>
)

const ICONS: Record<string, ReactNode> = {
  holidays: <><path className="i2" d="M4 25h24c-2 3-22 3-24 0Z" /><path className="i1" d="M15 25c1-6 0-10-2-14l2-1c3 5 3 10 2 15Z" /><path className="i3" d="M14 11C10 7 6 8 4 11c4-1 7 0 9 1-4 0-7 3-6 7 2-4 5-6 8-6 0 0 4 2 5 6 2-4 0-7-4-7 3-1 6-1 9 1-1-5-6-6-10-3 0-3 3-5 6-4-4-3-8 0-7 5Z" /><circle className="i4" cx="25" cy="7" r="3" /></>,
  corporate: <><rect className="i3" x="4" y="11" width="24" height="15" rx="3" /><path className="i1" d="M12 11V8a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3h-2.500V8.500h-3V11Z" /><path className="i2" d="M4 16h24v3H4Z" /><rect className="i4" x="14" y="15.5" width="4" height="5" rx="1" /></>,
  visa: <><rect className="i3" x="6" y="4" width="20" height="25" rx="3" /><circle className="i2" cx="16" cy="14" r="5.5" /><path className="i1" d="M10.5 13.400h11v1.200h-11ZM15.4 8.500h1.200v11h-1.200Z" /><rect className="i4" x="11" y="23" width="10" height="2" rx="1" /></>,
  flights: <><circle className="i2" cx="16" cy="16" r="12" /><path className="i3" d="M27 6c-1.5-1.5-3.5-.500-5 1l-4 4L7 8 5 10l9 5-4 4-3.5-.500L5 20l4 3 3 4 1.5-1.500L13 22l4-4 5 9 2-2-3-11 4-4c1.5-1.5 3-3 2-4Z" /></>,
  gallery: <><rect className="i2" x="7" y="5" width="21" height="17" rx="3" /><rect className="i3" x="4" y="9" width="21" height="18" rx="3" /><path className="i4" d="m6 25 6-8 4 5 3-3 4 6Z" /><circle className="i4" cx="19" cy="14" r="2" /></>,
  more: <><circle className="i2" cx="16" cy="16" r="12" /><circle className="i1" cx="10.5" cy="16" r="2" /><circle className="i1" cx="16" cy="16" r="2" /><circle className="i1" cx="21.5" cy="16" r="2" /></>,
  home: <><path className="i2" d="M7 14h18v13H7Z" /><path className="i3" d="M16 4 3 15l2 2L16 8l11 9 2-2Z" /><rect className="i1" x="13" y="19" width="6" height="8" rx="1" /></>,
  phone: <path className="i3" d="M10 4 6 6c-2 8 9 21 18 21l3-4-6-5-3 2c-2-1-5-4-6-7l2-3Z" />,
  chat: <><path className="i5" d="M16 4a12 12 0 0 0-10.4 18L4 28l6.2-1.600A12 12 0 1 0 16 4Z" /><path fill="#fff" d="M12.4 10c-.5 0-1.7.8-1.7 2.7 0 3.5 5.3 8.3 8.6 8.3 1.7 0 2.7-1 2.7-2.4 0-.8-2.8-2-3.3-2l-1.3 1.400c-1.3-.5-2.6-1.7-3.2-3l1-1.300c.2-.6-1-3.7-1.7-3.700Z" /></>,
}
export const Icon = ({ n }: { n: string }) => <svg className="icon" viewBox="0 0 32 32" aria-hidden="true">{ICONS[n] ?? ICONS.holidays}</svg>
export const iconFor = (link: string) => /corporate/.test(link) ? 'corporate' : /visa/.test(link) ? 'visa' : /flight/.test(link) ? 'flights' : /gallery/.test(link) ? 'gallery' : 'holidays'

const PLANE = 'M2 14 30 2 20 30l-5-11L2 14Zm13 5 9-11'
export const Go = ({ to, href, children, quiet }: { to?: string; href?: string; children: ReactNode; quiet?: boolean }) => {
  const inner = <><span>{children}</span><svg viewBox="0 0 32 32" aria-hidden="true"><path d={PLANE} /></svg></>
  const k = quiet ? 'go is-quiet' : 'go'
  return to ? <Link className={k} to={to}>{inner}</Link> : <a className={k} href={href} {...(href?.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{inner}</a>
}

/** Our own files have a small copy for phones: /video/x.mp4 and /video/x-s.mp4. */
const fit = (src: string) => asset(matchMedia('(max-width: 760px)').matches && src.startsWith('/video/') ? src.replace(/\.mp4$/, '-s.mp4') : src)
const small = (p: string) => p.startsWith('img/video/') && !PREVIEW ? asset(p.replace(/\.webp$/, '-s.webp')) : ''
export const mayPlay = () => matchMedia('(prefers-reduced-motion: no-preference)').matches && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData

/** A silent, looping background. The photo shows first; the video loads only when it is near the screen and the page has finished loading. */
export const BgVideo = ({ src, poster, on = true, eager, still }: { src?: string; poster?: string; on?: boolean; eager?: boolean; still?: boolean }) => {
  const box = useRef<HTMLDivElement>(null), vid = useRef<HTMLVideoElement>(null)
  const [file, setFile] = useState(''), [playing, setPlaying] = useState(false), [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = box.current; if (!el) return
    const io = new IntersectionObserver(e => setSeen(e[0].isIntersecting), { rootMargin: '200px' })
    io.observe(el); return () => io.disconnect()
  }, [])
  useEffect(() => { setPlaying(false); setFile('') }, [src])
  useEffect(() => {
    if (!src || file || !on || !seen || !mayPlay()) return
    let t = 0
    // The preview host may not send video in pieces, which Safari needs, so there the file is fetched whole.
    const load = () => PREVIEW ? void fetch(fit(src)).then(r => r.blob()).then(b => setFile(URL.createObjectURL(new Blob([b], { type: 'video/mp4' })))).catch(() => {}) : setFile(fit(src))
    const go = () => { t = window.setTimeout(load, 250) }
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true })
    return () => { clearTimeout(t); removeEventListener('load', go) }
  }, [src, on, seen, file])
  useEffect(() => { const v = vid.current; if (!v) return; if (on && seen && !still) void v.play().catch(() => {}); else v.pause() }, [on, seen, still, file])
  return (
    <div className={`bg${on ? ' is-on' : ''}`} ref={box} aria-hidden="true">
      {poster && <img src={asset(poster)} srcSet={small(poster) ? `${small(poster)} 720w, ${asset(poster)} 1280w` : undefined} sizes="100vw" width="1280" height="720" alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />}
      {file && <video ref={vid} src={file} className={playing ? 'is-playing' : ''} muted loop playsInline preload="auto" disablePictureInPicture onPlaying={() => setPlaying(true)} />}
    </div>
  )
}

/** A sideways list that scrolls by finger, wheel, arrow keys or the two buttons. */
export const Rail = ({ children, label, className = '' }: { children: ReactNode; label: string; className?: string }) => {
  const ul = useRef<HTMLUListElement>(null), [ends, setEnds] = useState([true, false])
  const look = () => { const u = ul.current; if (u) setEnds([u.scrollLeft < 8, u.scrollLeft + u.clientWidth > u.scrollWidth - 8]) }
  useEffect(() => { look(); addEventListener('resize', look); return () => removeEventListener('resize', look) }, [children])
  const step = (n: number) => { const u = ul.current; if (u) u.scrollBy({ left: n * Math.max(280, u.clientWidth * .8), behavior: mayPlay() ? 'smooth' : 'auto' }) }
  return (
    <div className={`rail ${className}`}>
      <ul ref={ul} onScroll={look} tabIndex={0} aria-label={label} data-show="stagger">{children}</ul>
      <button type="button" className="rail-b is-prev" onClick={() => step(-1)} disabled={ends[0]} aria-label={`${label}: previous`}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2 2 8l6 6" /></svg></button>
      <button type="button" className="rail-b is-next" onClick={() => step(1)} disabled={ends[1]} aria-label={`${label}: next`}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="m2 2 6 6-6 6" /></svg></button>
    </div>
  )
}

/** Charminar to Big Ben, with a plane crossing. Drawn for this site. */
export const Skyline = ({ children }: { children?: ReactNode }) => (
  <section className="skyline">
    <svg className="cloud c1" viewBox="0 0 200 70" aria-hidden="true"><path d="M30 66a22 22 0 0 1 2-44 34 34 0 0 1 64-8 28 28 0 0 1 44 14 20 20 0 0 1 28 38Z" /></svg>
    <svg className="cloud c2" viewBox="0 0 200 70" aria-hidden="true"><path d="M30 66a22 22 0 0 1 2-44 34 34 0 0 1 64-8 28 28 0 0 1 44 14 20 20 0 0 1 28 38Z" /></svg>
    <div className="jet" aria-hidden="true"><svg viewBox="0 0 150 46"><path className="trail" d="M2 30h70" /><path d="M74 26 66 8h7l14 14 34 2c10 0 18 3 18 6s-8 6-18 6l-34 1-16 8h-6l8-11Z" /></svg></div>
    <div className="wrap">{children}</div>
    <div className="city" aria-hidden="true"><img className="far" src={skyBack} width="1600" height="360" alt="" loading="lazy" /><img src={skyFront} width="1600" height="440" alt="" loading="lazy" /></div>
  </section>
)

/** Adds .in to [data-show] blocks as they arrive. Without script, or with reduced motion, everything is simply visible. */
export const useShow = (key: string) => useEffect(() => {
  if (!mayPlay()) return
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' })
  const add = () => document.querySelectorAll<HTMLElement>('[data-show]:not(.pre)').forEach(el => {
    el.classList.add('pre')
    if (el.dataset.show === 'stagger') [...el.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--n', String(Math.min(i, 7))))
    if (el.getBoundingClientRect().top < innerHeight * .9) el.classList.add('in'); else io.observe(el)
  })
  add()
  const mo = new MutationObserver(add); mo.observe(document.getElementById('main')!, { childList: true, subtree: true })
  return () => { io.disconnect(); mo.disconnect() }
}, [key])

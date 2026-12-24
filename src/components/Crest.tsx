import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QUARTERS, type Quarter, bounds, grow, outline, quarter, toPath } from '../lib/crest'
import { type Season, place as photoUrl, url, useContent } from '../lib/content'
import type { CrestScene } from './crest3d'

/** One quarter of the shield: its photo and the two lines written on it. */
export type Panel = { url: string; place: string; spot: string }

export const HAND = "Yellowtail, 'Brush Script MT', cursive", BODY = "'Albert Sans Variable', 'Albert Sans', system-ui, sans-serif"
export const FADE = '#4a1440', FADE_STOPS = [0, 0.62, 0.85]
/** If a font cannot load, the names are drawn in the fallback instead. */
export const loadFonts = (text: string) => Promise.all([document.fonts.load(`400 40px ${HAND}`, text), document.fonts.load(`600 40px ${BODY}`, text)]).then(() => {}, () => {})

let pen: CanvasRenderingContext2D | null = null
/** Width of a text in ems. The server and the first paint have no fonts to measure, so they use a safe guess. */
const ems = (text: string, font: string, real: boolean) => {
  if (real) pen ??= document.createElement('canvas').getContext('2d')
  if (!real || !pen) return text.length * 0.56
  pen.font = font; return pen.measureText(text).width / 100
}
const SHIELD = outline()
/** Half the width of the shield at a height. */
const edge = (y: number) => Math.max(...SHIELD.map((a, i) => { const b = SHIELD[(i + 1) % SHIELD.length]; return (a[1] - y) * (b[1] - y) > 0 || a[1] === b[1] ? 0 : a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) }))

/** Where the names go in quarter i, in shield units (y up). boxWidth is the shield box on screen in px. Shared with the 3D shield. */
export const lettering = (i: number, p: Panel, boxWidth: number, real: boolean) => {
  const top = i < 2, side = i % 2 ? 1 : -1, inner = 0.07
  const fit = (text: string, font: string, size: number, y: number) => ({ text, y, size: Math.min(size, (Math.min(edge(y + size * 0.8), edge(y - size * 0.25)) - inner - 0.045) / ems(text, font, real)) })
  // 3.2% of the shield's 1.92 units, but at least 13px on screen.
  const small = Math.max(0.032 * 1.92, (13 * 2.24) / boxWidth)
  // On a small shield the 13px line is relatively wide, so the lower names move up to where the shield is wider.
  const low = top ? 0.2 : Math.min(-0.48, -0.66 + (small - 0.0614) * 5.8)
  const y = p.spot ? low + small + 0.025 : low + 0.03
  return { x: side * inner, right: side > 0, place: fit(p.place, `400 100px ${HAND}`, 0.07 * 1.92, y), spot: p.spot ? fit(p.spot, `600 100px ${BODY}`, small, low) : null, fade: [y + 0.32, y + 0.1, y] }
}

/** The logo's shield, with a photo in each quarter. Server-rendered as SVG; upgraded to 3D where the device can take it. */
export const Crest = ({ season }: { season: Season }) => {
  const c = useContent(), nav = useNavigate(), uid = useId().replace(/[^a-z0-9]/gi, '')
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<CrestScene | null>(null)
  const [live, setLive] = useState(false), [width, setWidth] = useState(320), [fonts, setFonts] = useState(0)
  const [hot, setHot] = useState<number | null>(null), first = useRef(true), [turned, setTurned] = useState(false)
  // Content saved before the names existed has no place or spot.
  const picks = c.site.seasons[season].picks.slice(0, 4).flatMap(({ destination, photo, place, spot }) => { const d = c.destinations.find(x => x.slug === destination); return d ? [{ d, url: photoUrl(photo), place: place?.trim() || d.name, spot: spot?.trim() || '' }] : [] })
  const go = useRef<(i: number) => void>(() => {})
  go.current = i => picks[i] && nav(url.dest(picks[i].d))
  const panels: Panel[] = picks.map(({ url, place, spot }) => ({ url, place, spot }))
  const key = JSON.stringify(panels)

  useEffect(() => {
    const el = box.current, cv = canvas.current
    const conn = (navigator as { connection?: { saveData?: boolean } }).connection
    const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
    // Phones keep the SVG crest: same look, no 3D download and no work for the processor.
    if (!el || !cv || conn?.saveData || mem < 4 || !matchMedia('(min-width: 700px) and (hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let dead = false
    const start = () => import('./crest3d').then(m => m.createCrest(cv, el, panels, { onHover: setHot, onPick: i => go.current(i), onSlow: () => { scene.current = null; setLive(false) } })).then(s => {
      if (dead) return s?.dispose()
      if (s) { scene.current = s; setLive(true) }
    }).catch(() => {})
    // Safari has no requestIdleCallback.
    const canIdle = 'requestIdleCallback' in window
    const idle = canIdle ? requestIdleCallback(start, { timeout: 1800 }) : Number(setTimeout(start, 600))
    return () => { dead = true; if (canIdle) cancelIdleCallback(idle); else clearTimeout(idle); scene.current?.dispose(); scene.current = null }
  }, [])
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { if (e.contentRect.width) setWidth(Math.floor(e.contentRect.width / 10) * 10) })
    ro.observe(box.current!); return () => ro.disconnect()
  }, [])
  useEffect(() => { let on = true; void loadFonts(panels.map(p => p.place + p.spot).join('')).then(() => { if (on) setFonts(n => n + 1) }); return () => { on = false } }, [key])
  useEffect(() => { scene.current?.setPhotos(panels); if (first.current) first.current = false; else setTurned(true) }, [key])
  useEffect(() => { scene.current?.setPhotos(panels); scene.current?.setHot(hot) }, [live])
  useEffect(() => { scene.current?.setHot(hot) }, [hot])

  return (
    <div className="crest">
      <div className={`crest-box${live ? ' is-live' : ''}`} ref={box}>
        <svg key={key} className={turned ? 'turn' : undefined} viewBox="-1.12 -1.22 2.24 2.6" aria-hidden="true">
          <defs>
            <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a3a7d" /><stop offset="1" stopColor="#dc4a73" /></linearGradient>
            {QUARTERS.map(q => <clipPath id={`${uid}${q}`} key={q}><path d={toPath(quarter(q))} /></clipPath>)}
          </defs>
          <path d={toPath(grow(SHIELD, 1.09))} fill={`url(#g${uid})`} />
          <path d={toPath(grow(SHIELD, 1.06))} fill="#fff" />
          <path className="shine" d={toPath(grow(SHIELD, 1.075))} pathLength={100} fill="none" />
          {QUARTERS.map((q: Quarter, i) => {
            const p = panels[i]; if (!p) return null
            const b = bounds(quarter(q)), at = { x: b.x0, y: -b.y1, width: b.x1 - b.x0, height: b.y1 - b.y0 }, t = lettering(i, p, width, fonts > 0), [from, mid, full] = t.fade
            const cx = (b.x0 + b.x1) / 2, cy = -(b.y0 + b.y1) / 2
            return (
              <g key={q} transform={hot === i ? `translate(${cx} ${cy}) scale(1.06) translate(${-cx} ${-cy})` : undefined}>
                <linearGradient id={`f${uid}${q}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={-from} y2={-full}>{[0, (from - mid) / (from - full), 1].map((o, k) => <stop key={k} offset={o} stopColor={FADE} stopOpacity={FADE_STOPS[k]} />)}</linearGradient>
                <g clipPath={`url(#${uid}${q})`}>
                  <image href={p.url} {...at} preserveAspectRatio="xMidYMid slice" />
                  <rect {...at} fill={`url(#f${uid}${q})`} />
                  {/* Browsers draw letters badly at sizes below 1, so the text is written 100 times larger and scaled down. */}
                  <g transform="scale(.01)" fill="#fff" textAnchor={t.right ? 'start' : 'end'}>
                    <text x={t.x * 100} y={-t.place.y * 100} fontSize={t.place.size * 100} style={{ fontFamily: HAND, fontWeight: 400 }}>{t.place.text}</text>
                    {t.spot && <text x={t.x * 100} y={-t.spot.y * 100} fontSize={t.spot.size * 100} style={{ fontFamily: BODY, fontWeight: 600 }}>{t.spot.text}</text>}
                  </g>
                </g>
              </g>
            )
          })}
        </svg>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <ul className="sr" aria-label="Places on the shield">{picks.map((p, i) => <li key={i}><Link to={url.dest(p.d)} onFocus={() => setHot(i)} onBlur={() => setHot(null)}>{p.spot ? `${p.place}, ${p.spot}` : p.place}</Link></li>)}</ul>
    </div>
  )
}

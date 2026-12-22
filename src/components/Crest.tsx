import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QUARTERS, type Quarter, bounds, grow, outline, quarter, toPath } from '../lib/crest'
import { type Season, fromPrice, inr, place, url, useContent } from '../lib/content'
import type { CrestScene } from './crest3d'

/** The logo's shield, with a photo in each quarter. Server-rendered as SVG; upgraded to 3D where the device can take it. */
export const Crest = ({ season }: { season: Season }) => {
  const c = useContent(), nav = useNavigate(), uid = useId().replace(/[^a-z0-9]/gi, '')
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<CrestScene | null>(null)
  const [live, setLive] = useState(false)
  const [hot, setHot] = useState<number | null>(null)
  const picks = c.site.seasons[season].picks.slice(0, 4).flatMap(({ destination, photo }) => { const d = c.destinations.find(x => x.slug === destination); return d ? [{ d, photo }] : [] })
  const go = useRef<(i: number) => void>(() => {})
  go.current = i => picks[i] && nav(url.dest(picks[i].d))
  const photos = picks.map(p => place(p.photo))
  const photoKey = photos.join()

  useEffect(() => {
    const el = box.current, cv = canvas.current
    const conn = (navigator as { connection?: { saveData?: boolean } }).connection
    const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
    // Phones keep the SVG crest: same look, no 3D download and no work for the processor.
    if (!el || !cv || conn?.saveData || mem < 4 || !matchMedia('(min-width: 900px) and (hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let dead = false
    const start = () => import('./crest3d').then(m => m.createCrest(cv, el, photos, { onHover: setHot, onPick: i => go.current(i), onSlow: () => { scene.current = null; setLive(false) } })).then(s => {
      if (dead) return s?.dispose()
      if (s) { scene.current = s; setLive(true) }
    }).catch(() => {})
    // Safari has no requestIdleCallback.
    const canIdle = 'requestIdleCallback' in window
    const idle = canIdle ? requestIdleCallback(start, { timeout: 1800 }) : Number(setTimeout(start, 600))
    return () => { dead = true; if (canIdle) cancelIdleCallback(idle); else clearTimeout(idle); scene.current?.dispose(); scene.current = null }
  }, [])
  useEffect(() => { scene.current?.setPhotos(photos) }, [photoKey, live])
  useEffect(() => { scene.current?.setHot(hot) }, [hot])

  const whole = outline()
  return (
    <div className="crest">
      <div className={`crest-box${live ? ' is-live' : ''}`} ref={box}>
        <svg viewBox="-1.12 -1.22 2.24 2.6" aria-hidden="true">
          <defs>
            <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a3a7d" /><stop offset="1" stopColor="#dc4a73" /></linearGradient>
            {QUARTERS.map(q => <clipPath id={`${uid}${q}`} key={q}><path d={toPath(quarter(q))} /></clipPath>)}
          </defs>
          <path d={toPath(grow(whole, 1.09))} fill={`url(#g${uid})`} />
          <path d={toPath(grow(whole, 1.06))} fill="#fff" />
          {QUARTERS.map((q: Quarter, i) => {
            const b = bounds(quarter(q))
            return picks[i] && <image key={q + photos[i]} href={photos[i]} x={b.x0} y={-b.y1} width={b.x1 - b.x0} height={b.y1 - b.y0} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${uid}${q})`} />
          })}
        </svg>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <ul className="crest-list">
        {picks.map(({ d }, i) => {
          const p = fromPrice(c, d.slug)
          return (
            <li key={d.slug} className={`q-${QUARTERS[i]}${hot === i ? ' is-hot' : ''}`}>
              <Link to={url.dest(d)} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)}>
                <strong>{d.name}</strong><span>{p ? `from ${inr(p)}` : `${d.daysMin}–${d.daysMax} days`}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

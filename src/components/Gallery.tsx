import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { asset, useContent } from '../lib/content'

const CATS = [['all', 'All'], ['couples', 'Couples'], ['families', 'Families'], ['groups', 'Groups']] as const

/** Two rows of real photos drifting in opposite directions. They stop under the pointer or a tap on Pause. */
export const GalleryRows = () => {
  const c = useContent(), [still, setStill] = useState(false), n = Math.min(c.gallery.length, 18), rows = [c.gallery.slice(0, Math.ceil(n / 2)), c.gallery.slice(Math.ceil(n / 2), n)]
  return (
    <div className={still ? 'rows-2 is-still' : 'rows-2'}>
      {rows.map((r, i) => <div key={i} className="drift">{[0, 1].map(k => <ul key={k} aria-hidden={k ? true : undefined}>{r.map(g => <li key={g.id}><Link to="/gallery" tabIndex={k ? -1 : undefined}><img src={asset(g.src)} width={g.w} height={g.h} alt={k ? '' : g.alt} loading="lazy" /></Link></li>)}</ul>)}</div>)}
      <button type="button" className="hold" onClick={() => setStill(!still)} aria-label={still ? 'Move the photos' : 'Pause the photos'}><svg viewBox="0 0 12 12" aria-hidden="true"><path d={still ? 'M2 1l9 5-9 5Z' : 'M2 1h3v10H2ZM7 1h3v10H7Z'} /></svg></button>
    </div>
  )
}

export const GalleryGrid = ({ limit, filter }: { limit?: number; filter?: boolean }) => {
  const c = useContent(), [cat, setCat] = useState('all'), [at, setAt] = useState<number | null>(null), box = useRef<HTMLDialogElement>(null)
  const all = c.gallery
  const list = (cat === 'all' ? all : all.filter(g => g.category === cat)).slice(0, limit)
  const open = at !== null ? list[at] : null
  const step = (n: number) => setAt(a => (a === null ? a : (a + n + list.length) % list.length))
  useEffect(() => { const d = box.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close() }, [open])
  return (
    <div className={limit ? 'gal gal-strip' : 'gal wrap'}>
      {filter && <div className="seasons" role="group" aria-label="Filter photos">{CATS.map(([k, n]) => <button type="button" key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>{n}</button>)}</div>}
      {list.length ? <ul>{list.map((g, i) => (
        <li key={g.id} style={{ '--r': g.w / g.h } as React.CSSProperties}><button type="button" onClick={() => setAt(i)} aria-label={`Open photo: ${g.alt}`}><img src={asset(g.src)} width={g.w} height={g.h} alt={g.alt} loading="lazy" /></button></li>
      ))}</ul> : <p>No photos here yet. Add some from the admin gallery.</p>}
      <dialog ref={box} className="light" onClose={() => setAt(null)} onClick={e => e.target === box.current && setAt(null)} onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
        {open && <><img src={asset(open.src)} width={open.w} height={open.h} alt={open.alt} /><div><button type="button" onClick={() => step(-1)}>Previous</button><p>{open.alt}</p><button type="button" onClick={() => step(1)}>Next</button><button type="button" onClick={() => setAt(null)}>Close</button></div></>}
      </dialog>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { asset, useContent } from '../lib/content'

const CATS = [['all', 'All'], ['couples', 'Couples'], ['families', 'Families'], ['groups', 'Groups']] as const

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

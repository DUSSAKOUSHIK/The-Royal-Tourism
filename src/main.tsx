import '@fontsource-variable/montserrat/wght.css'
import '@fontsource/yellowtail/latin-400.css'
import '@fontsource-variable/albert-sans/wght.css'
import './styles.css'
import { useEffect, useRef } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import { App } from './App'
import { type Content, PREVIEW, packed } from './lib/content'
import { SITE } from './lib/site'

const root = document.getElementById('root')!
/** The preview host only allows plain #names in the address, so /a/b is written #a--b. */
const toHash = (p: string) => (p === '/' ? '' : '#' + p.slice(1).replace(/\//g, '--'))
const fromHash = () => '/' + location.hash.slice(1).replace(/--/g, '/')
const HashSync = () => {
  const { pathname } = useLocation(), nav = useNavigate(), now = useRef(pathname); now.current = pathname
  useEffect(() => { if (fromHash() !== pathname) location.hash = toHash(pathname) }, [pathname])
  useEffect(() => { const f = () => { if (fromHash() !== now.current) nav(fromHash()) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return null
}
if (PREVIEW) {
  const start = async () => {
    const note = document.createElement('p'); note.style.cssText = 'padding:30vh 24px;text-align:center'; note.textContent = 'Loading photos…'; root.append(note)
    const [seed, res] = await Promise.all([import('../content/seed.json'), fetch('photos.json')])
    const photos = (await res.json()) as Record<string, string>
    await Promise.all(Object.entries(photos).map(async ([k, v]) => { const raw = Uint8Array.from(atob(v), c => c.charCodeAt(0)); packed[k] = URL.createObjectURL(new Blob([raw], { type: 'image/webp' })) }))
    createRoot(root).render(<MemoryRouter initialEntries={[fromHash()]}><HashSync /><App initial={{ ...(seed.default as unknown as Content), site: SITE, month: new Date().getMonth() + 1 }} /></MemoryRouter>)
  }
  void start().catch(() => { root.textContent = 'The preview could not load. Refresh the page to try again.' })
} else {
  const data = JSON.parse(document.getElementById('content')!.textContent!) as Content
  hydrateRoot(root, <BrowserRouter><App initial={data} /></BrowserRouter>)
}

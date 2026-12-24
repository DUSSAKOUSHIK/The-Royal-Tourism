import { useState } from 'react'
import { api } from '../lib/api'
import { MONTHS, asset, place, useContent } from '../lib/content'
import { BLANK, blank, isPhoto } from '../lib/site'

export const say = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.')
/** Photos from phones are huge, so shrink them in the browser before they are sent. */
export const shrink = async (f: File, max = 1400) => {
  const bmp = await createImageBitmap(f), k = Math.min(1, max / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas')
  cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k); cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height)
  const blob = await new Promise<Blob | null>(r => cv.toBlob(r, 'image/webp', 0.8))
  if (!blob) throw new Error('This browser could not read that photo. Try a JPEG.')
  return { blob, w: cv.width, h: cv.height }
}

const NAMES: Record<string, string> = { stats: 'Numbers on the skyline', heroVideoLink: 'Opening video (MP4 link)', videoLink: 'Background video (MP4 link)', shootVideoLink: 'Shoot background video (MP4 link)', askVideoLink: 'Enquiry background video (MP4 link)', posterPhoto: 'Photo shown before the video plays', heroPosterPhoto: 'Photo shown before the opening video plays', why: 'Reasons to travel with you', trust: 'Short promises under the search box', cruises: 'Cruise lines', partners: 'Partner logos', logoPhoto: 'Logo', q: 'Question', a: 'Answer', zip: 'PIN code', daysMin: 'Shortest trip (days)', daysMax: 'Longest trip (days)', kind: 'India or international', see: 'What to see', do: 'Things to do', eat: 'What to eat', gateway: 'Getting there', hero: 'Main photo', price: 'Price per person (₹)', by: 'Planned by (staff name)', work: 'Completed work', featured: 'Packages on the homepage', picks: 'Four destinations in the crest', line: 'Line under the crest', place: 'Place name on the shield', spot: 'Small line under it', whatsapp: 'WhatsApp number (with 91, digits only)', rule: 'Current rule, in one or two sentences', checkedOn: 'Date you checked this', body: 'Policy text (## for a heading, - for a list)', top: 'Main menu, after Holidays', more: 'Under More' }
export const nameOf = (k: string) => NAMES[k] ?? (k.startsWith('/') ? (k === '/' ? 'Homepage' : k) : k.replace(/([A-Z0-9])/g, ' $1').toLowerCase().replace(/^./, x => x.toUpperCase()))
const LONG = /text|intro|about|answer|^a$|body|description|rule|eat|tagline|gateway|street/i
const titleOf = (v: unknown, i: number, c: ReturnType<typeof useContent>) => {
  const o = v as Record<string, string>, d = o?.destination && c.destinations.find(x => x.slug === o.destination)?.name
  return o?.name || o?.title || o?.q || o?.label || o?.city || (o?.package && c.packages.find(x => x.slug === o.package)?.name) || d || `Item ${i + 1}`
}

const Photo = ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => {
  const [msg, setMsg] = useState('')
  return <div className="photo-field"><label htmlFor={id}>{nameOf(id.split('.').pop()!)}</label>{value && <img src={/[/:]/.test(value) ? asset(value) : place(value, true)} alt="" />}
    <input id={id} type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (!f) return; setMsg('Uploading…'); shrink(f).then(s => api.upload(s.blob)).then(src => { onChange(src); setMsg('') }).catch(x => setMsg(say(x))) }} />
    {value && <button type="button" className="link" onClick={() => onChange('')}>Remove photo</button>}{msg && <small role="status">{msg}</small>}</div>
}

type P = { shape: unknown; value: unknown; onChange: (v: unknown) => void; name?: string; id?: string }
/** Draws a form from the shape of the content, so every field that exists can be edited. */
export const Fields = ({ shape, value, onChange, name = '', id = 'f' }: P): React.ReactNode => {
  const c = useContent()
  if (Array.isArray(shape)) {
    const item = shape[0] ?? BLANK[name] ?? '', list = Array.isArray(value) ? value : []
    if (name === 'months') return <fieldset className="month-pick"><legend>Best months</legend>{MONTHS.map((m, i) => <label key={m}><input type="checkbox" checked={list.includes(i + 1)} onChange={e => { const s = new Set(list as number[]); if (e.target.checked) s.add(i + 1); else s.delete(i + 1); const r = [...s].sort((a, b) => a - b); const cut = r.findIndex((x, j) => j > 0 && x - r[j - 1] > 1); onChange(r.includes(1) && r.includes(12) && cut > 0 ? [...r.slice(cut), ...r.slice(0, cut)] : r) }} />{m.slice(0, 3)}</label>)}</fieldset>
    if (typeof item === 'string') return <label htmlFor={id}>{nameOf(name)} (one on each line)<textarea id={id} rows={Math.max(3, list.length + 1)} value={list.join('\n')} onChange={e => onChange(e.target.value.split('\n'))} /></label>
    const set = (i: number, v: unknown) => onChange(list.map((x, j) => (j === i ? v : x)))
    const move = (i: number, n: number) => { const l = [...list]; const [x] = l.splice(i, 1); l.splice(i + n, 0, x); onChange(l) }
    return <fieldset className="list-field"><legend>{nameOf(name)}</legend>{list.map((v, i) => <details key={i}><summary>{titleOf(v, i, c)}</summary><div><Fields shape={item} value={v} onChange={x => set(i, x)} id={`${id}.${i}`} />
      <p>{i > 0 && <button type="button" className="link" onClick={() => move(i, -1)}>Move up</button>} {i < list.length - 1 && <button type="button" className="link" onClick={() => move(i, 1)}>Move down</button>} <button type="button" className="link err" onClick={() => onChange(list.filter((_, j) => j !== i))}>Remove</button></p></div></details>)}
      <button type="button" className="link" onClick={() => onChange([...list, blank(item)])}>Add to {nameOf(name).toLowerCase()}</button></fieldset>
  }
  if (shape && typeof shape === 'object') {
    const o = (value ?? {}) as Record<string, unknown>, set = (k: string, v: unknown) => onChange({ ...o, [k]: v })
    return <div className="group">{Object.entries(shape).map(([k, s]) => s && typeof s === 'object' && !Array.isArray(s)
      ? <details key={k}><summary>{nameOf(k)}</summary><div><Fields shape={s} value={o[k]} onChange={v => set(k, v)} name={k} id={`${id}.${k}`} /></div></details>
      : <Fields key={k} shape={s} value={o[k]} onChange={v => set(k, v)} name={k} id={`${id}.${k}`} />)}</div>
  }
  if (typeof shape === 'number') return <label htmlFor={id}>{nameOf(name)}<input id={id} inputMode="numeric" value={String(value || '')} onChange={e => onChange(Number(e.target.value.replace(/\D/g, '')))} /></label>
  const v = String(value ?? '')
  if (isPhoto(name)) return <Photo id={id} value={v} onChange={onChange} />
  if (name === 'kind') return <label htmlFor={id}>{nameOf(name)}<select id={id} value={v} onChange={e => onChange(e.target.value)}><option value="domestic">India</option><option value="international">International</option></select></label>
  if (name === 'destination' || name === 'package') return <label htmlFor={id}>{nameOf(name)}<select id={id} value={v} onChange={e => onChange(e.target.value)}><option value="">None</option>{(name === 'package' ? c.packages : c.destinations).map(x => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></label>
  return <label htmlFor={id}>{nameOf(name)}{LONG.test(name) || v.length > 90 ? <textarea id={id} rows={name === 'body' ? 26 : Math.min(9, Math.max(2, Math.ceil(v.length / 85) + v.split('\n').length - 1))} value={v} onChange={e => onChange(e.target.value)} /> : <input id={id} value={v} onChange={e => onChange(e.target.value)} />}</label>
}

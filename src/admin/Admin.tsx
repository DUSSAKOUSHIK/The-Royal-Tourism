import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { type Enquiry, type ImportKind, type ImportResult, type Me, type Staff, api } from '../lib/api'
import { FIELDS, check, complete, guess, parseCsv, slugify } from '../lib/bulk'
import { type Content, type Destination, PREVIEW, type Pack, type Post, SEASON_KEYS, asset, inr, useContent, useStore } from '../lib/content'
import { DEST_SHAPE, PACK_SHAPE, SECTIONS, SITE, type SectionKey, conform } from '../lib/site'
import { Fields, say, shrink } from './Fields'
import { Prose } from '../pages/Pages'

const csv = (rows: (string | number | boolean | undefined)[][]) => rows.map(r => r.map(x => { const s = String(x ?? ''); return `"${(/^[=+\-@\t]/.test(s) && !/^\+?\d[\d\s-]*$/.test(s) ? "'" + s : s).replace(/"/g, '""')}"` }).join(',')).join('\r\n')
const save = (name: string, text: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }

const Enquiries = () => {
  const [list, setList] = useState<Enquiry[] | null>(null), [err, setErr] = useState('')
  useEffect(() => { api.enquiries().then(setList).catch(e => setErr(say(e))) }, [])
  const mark = (id: number, status: string) => api.setStatus(id, status).then(() => setList(l => l!.map(x => (x.id === id ? { ...x, status } : x)))).catch(e => setErr(say(e)))
  if (err) return <p className="err" role="alert">{err}</p>
  if (!list) return <p>Loading enquiries…</p>
  if (!list.length) return <p>No enquiries yet. {PREVIEW ? <>Send one from the <Link to="/contact-us">contact page</Link> and it will show here.</> : 'New ones appear here as soon as they are sent.'}</p>
  return <>{!PREVIEW && <p><button className="link" onClick={() => save('enquiries.csv', csv([['Date', 'Name', 'Phone', 'Destination', 'Month', 'Travellers', 'Message', 'Status'], ...list.map(e => [e.at, e.name, e.phone, e.destination, e.month, e.travellers, e.message, e.status])]))}>Download as CSV</button> <button className="link" onClick={() => void api.subscribers().then(l => save('newsletter.csv', csv([['Email', 'Joined'], ...l.map(x => [x.email, x.at])]))).catch(e => setErr(say(e)))}>Download newsletter list</button></p>}
    <ul className="enq">{list.map(e => <li key={e.id} className={e.status}><div><h3>{e.name}</h3><p><a href={`tel:${e.phone}`}>{e.phone}</a></p><p>{[e.destination || 'Destination open', e.month || 'month flexible', e.travellers].filter(Boolean).join(', ')}</p>{e.message && <p>{e.message}</p>}<small>{e.at && new Date(e.at).toLocaleString('en-IN')}</small></div>
      <label>Status<select value={e.status} onChange={x => mark(e.id!, x.target.value)}><option value="new">New</option><option value="called">Called</option><option value="quoted">Quoted</option><option value="booked">Booked</option><option value="closed">Closed</option></select></label></li>)}</ul></>
}

const EMPTY: Post = { slug: '', title: '', description: '', cover: 'kp1', date: '', destination: '', author: 'The Royal Tourism team', body: '' }
const Blog = () => {
  const { content: c, setContent } = useStore(), [p, setP] = useState<Post | null>(null), [old, setOld] = useState(''), [msg, setMsg] = useState(''), [sure, setSure] = useState('')
  const edit = async (x: Post) => { setMsg(''); try { setP({ ...x, body: x.body ?? (await api.postBody(x.slug)) }); setOld(x.slug) } catch (e) { setMsg(say(e)) } }
  const put = async () => {
    if (!p) return
    const x = { ...p, slug: old || slugify(p.title), date: p.date || new Date().toISOString().slice(0, 10), description: p.description || (p.body ?? '').replace(/^##.*$/gm, '').replace(/\s+/g, ' ').trim().slice(0, 155) }
    if (!old && c.posts.some(y => y.slug === x.slug)) return setMsg('Another post already has this title. Change the title a little.')
    try { await api.savePost(x); setContent(k => ({ ...k, posts: [x, ...k.posts.filter(y => y.slug !== x.slug)].sort((a, b) => b.date.localeCompare(a.date)) })); setP(null); setMsg(`Published “${x.title}”.`) } catch (e) { setMsg(say(e)) }
  }
  const del = async (slug: string) => { try { await api.deletePost(slug); setContent(k => ({ ...k, posts: k.posts.filter(y => y.slug !== slug) })); setSure(''); setMsg('Deleted.') } catch (e) { setMsg(say(e)) } }
  if (!p) return <>{msg && <p role="status">{msg}</p>}<p><button className="btn" onClick={() => { setP(EMPTY); setOld(''); setMsg('') }}>Write a post</button></p>
    <ul className="rows">{c.posts.map(x => <li key={x.slug}><Link to={`/blogs/${x.slug}`}>{x.title}</Link><span>{x.date}</span><button className="link" onClick={() => void edit(x)}>Edit</button>{sure === x.slug ? <button className="link err" onClick={() => void del(x.slug)}>Yes, delete it</button> : <button className="link" onClick={() => setSure(x.slug)}>Delete</button>}</li>)}</ul></>
  return (
    <form className="editor" onSubmit={e => { e.preventDefault(); void put() }}>
      <div><label>Title<input required value={p.title} onChange={e => setP({ ...p, title: e.target.value })} maxLength={140} /></label>
        <label>Summary for Google ({p.description.length} of 155)<textarea rows={2} maxLength={155} value={p.description} onChange={e => setP({ ...p, description: e.target.value })} /></label>
        <label>Article<textarea rows={16} required value={p.body} onChange={e => setP({ ...p, body: e.target.value })} /></label><small>Start a line with ## for a heading or - for a list. Links: [text](/contact-us)</small>
        <label>Destination<select value={p.destination} onChange={e => setP({ ...p, destination: e.target.value })}><option value="">None</option>{c.destinations.map(d => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select></label>
        <label>Author<input value={p.author} onChange={e => setP({ ...p, author: e.target.value })} /></label>
        <label>Cover photo<input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) shrink(f).then(s => api.upload(s.blob)).then(src => setP(q => q && { ...q, cover: src, coverDir: undefined })).catch(x => setMsg(say(x))) }} /></label>
        {msg && <p className="err" role="alert">{msg}</p>}<p><button className="btn">Publish</button> <button type="button" className="link" onClick={() => setP(null)}>Cancel</button></p></div>
      <div className="prose peek"><h1>{p.title || 'Your title'}</h1><Prose text={p.body || 'The article shows here as you type.'} /></div>
    </form>
  )
}

const Gallery = () => {
  const { content: c, setContent } = useStore(), [cat, setCat] = useState('couples'), [msg, setMsg] = useState(''), [ok, setOk] = useState(false), [sure, setSure] = useState('')
  const add = async (files: FileList | null) => {
    let n = 0; const all = [...(files ?? [])]
    for (const f of all) {
      setMsg(`Adding ${n + 1} of ${all.length}…`)
      try { const s = await shrink(f, 1200); const photo = await api.addPhoto({ id: `${slugify(f.name.replace(/\.\w+$/, '')) || 'photo'}-${Date.now().toString(36)}${n}`, category: cat, w: s.w, h: s.h, alt: f.name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' '), src: '' }, s.blob); setContent(k => ({ ...k, gallery: [photo, ...k.gallery] })); n++ } catch (e) { setMsg(`${f.name}: ${say(e)}`); return }
    }
    setMsg(`Added ${n} ${n === 1 ? 'photo' : 'photos'}.`)
  }
  return <><div className="admin-bar"><label>Category<select value={cat} onChange={e => setCat(e.target.value)}><option value="couples">Couples</option><option value="families">Families</option><option value="groups">Groups</option></select></label>
    <label className="check"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} /><span>Everyone in these photos, or a parent, has agreed to be shown</span></label>
    <label>Photos<input type="file" accept="image/*" multiple disabled={!ok} onChange={e => void add(e.target.files)} /></label></div><p>The first ten photos show on the homepage.</p>{msg && <p role="status">{msg}</p>}
    <ul className="thumbs">{c.gallery.map(g => <li key={g.id}><img src={asset(g.src)} alt={g.alt} width={g.w} height={g.h} loading="lazy" /><button className="link" onClick={() => void api.frontPhoto(g.id).then(() => setContent(k => ({ ...k, gallery: [g, ...k.gallery.filter(x => x.id !== g.id)] }))).catch(e => setMsg(say(e)))}>Move to front</button><button className="link" onClick={() => { if (sure !== g.id) return setSure(g.id); api.deletePhoto(g.id).then(() => setContent(k => ({ ...k, gallery: k.gallery.filter(x => x.id !== g.id) }))).catch(e => setMsg(say(e))) }}>{sure === g.id ? 'Yes, remove it' : 'Remove'}</button></li>)}</ul></>
}

const Trips = ({ kind }: { kind: 'packages' | 'destinations' }) => {
  const { content: c, setContent } = useStore(), packs = kind === 'packages', shape = packs ? PACK_SHAPE : DEST_SHAPE
  const [v, setV] = useState<Record<string, unknown> | null>(null), [old, setOld] = useState(''), [msg, setMsg] = useState(''), [sure, setSure] = useState(false), [find, setFind] = useState('')
  const open = (x: Pack | Destination | null) => { setMsg(''); setSure(false); setOld(x?.slug ?? ''); setV(conform(shape, x ?? (packs ? { destination: c.destinations[0]?.slug } : { months: [10, 11, 12, 1, 2, 3], daysMin: 3, daysMax: 5 })) as Record<string, unknown>) }
  const put = async () => {
    const name = String(v!.name).trim(), slug = old || (packs ? slugify(name) : `royal-${slugify(name)}`)
    if (!name) return setMsg('Give it a name.')
    if (packs && !(Number(v!.price) > 0)) return setMsg('Enter a price in rupees.')
    if (!old && (c[kind] as { slug: string }[]).some(x => x.slug === slug)) return setMsg('Something with this name already exists.')
    const row = packs ? { ...v, slug, nights: v!.nights || null, days: v!.days || null, photo: v!.photo || 'bal1' } as unknown as Pack : { ...v, slug, hero: v!.hero || null } as unknown as Destination
    try { await (packs ? api.savePack(row as Pack) : api.saveDest(row as Destination)); setContent(k => ({ ...k, [kind]: old ? (k[kind] as { slug: string }[]).map(x => (x.slug === slug ? row : x)) : [...k[kind], row] }) as Content); setV(null); setMsg(`Saved ${name}.`) } catch (e) { setMsg(say(e)) }
  }
  const del = async () => { if (!sure) return setSure(true); try { await api.drop(kind, old); setContent(k => ({ ...k, [kind]: (k[kind] as { slug: string }[]).filter(x => x.slug !== old) }) as Content); setV(null); setMsg('Deleted.') } catch (e) { setMsg(say(e)) } }
  if (v) return <form className="sheet" onSubmit={e => { e.preventDefault(); void put() }}><p><button type="button" className="link" onClick={() => setV(null)}>Back to the list</button></p><Fields shape={shape} value={v} onChange={x => setV(x as Record<string, unknown>)} />
    {msg && <p className="err" role="alert">{msg}</p>}<div className="savebar"><button className="btn">Save</button>{old && <button type="button" className="link err" onClick={() => void del()}>{sure ? 'Yes, delete it' : 'Delete'}</button>}</div></form>
  const rows = (c[kind] as (Pack | Destination)[]).filter(x => x.name.toLowerCase().includes(find.toLowerCase()))
  return <>{msg && <p role="status">{msg}</p>}<div className="admin-bar"><label>Find<input type="search" value={find} onChange={e => setFind(e.target.value)} /></label><button type="button" className="btn" onClick={() => open(null)}>{packs ? 'Add a package' : 'Add a destination'}</button></div>
    <ul className="rows">{rows.map(x => <li key={x.slug}><span className="grow">{x.name}</span><span>{'price' in x ? inr(x.price) : x.kind === 'domestic' ? 'India' : 'International'}</span><button className="link" onClick={() => open(x)}>Edit</button></li>)}</ul></>
}

const Pages = () => {
  const { content: c, setContent } = useStore(), [key, setKey] = useState<SectionKey>('home'), [v, setV] = useState<unknown>(c.site.home), [dirty, setDirty] = useState(false), [msg, setMsg] = useState(''), [err, setErr] = useState('')
  const show = (k: SectionKey, value: unknown, note = '') => { setContent(x => ({ ...x, site: { ...x.site, [k]: value } })); setV(value); setDirty(false); setErr(''); setMsg(note) }
  const pick = (k: SectionKey) => { if (dirty) return setErr('Save or discard your changes to this page first.'); setKey(k); setV(c.site[k]); setMsg(''); setErr('') }
  const put = () => { setErr(''); Promise.resolve().then(() => api.saveSection(key, conform(SITE[key], v, key))).then(x => show(key, x, 'Saved. The website shows it now.')).catch(e => setErr(say(e))) }
  return <div className="pages"><nav aria-label="Pages to edit">{(Object.keys(SECTIONS) as SectionKey[]).map(k => <button type="button" key={k} aria-pressed={k === key} onClick={() => pick(k)}>{SECTIONS[k]}</button>)}</nav>
    <form className="sheet" key={key} onSubmit={e => { e.preventDefault(); put() }}><h2>{SECTIONS[key]}</h2><p>In a title, put *stars* around one word to set it in the brush lettering. For a background video, paste an MP4 link from Cloudinary.</p>
      {key === 'seasons' && <label className="inline">Season showing now<select value={c.season ?? 'auto'} onChange={e => { const season = e.target.value as Content['season']; api.season(season!).then(() => { setContent(k => ({ ...k, season })); setMsg('Season saved.') }).catch(x => setErr(say(x))) }}><option value="auto">Follow the calendar</option>{SEASON_KEYS.map(k => <option key={k} value={k}>{c.site.seasons[k].label}</option>)}</select></label>}
      <Fields shape={SITE[key]} value={v} name={key} onChange={x => { setV(x); setDirty(true); setMsg('') }} />
      <div className="savebar"><button className="btn" disabled={!dirty}>Save</button>{dirty && <button type="button" className="link" onClick={() => { setV(c.site[key]); setDirty(false); setErr('') }}>Discard changes</button>}{!dirty && !PREVIEW && <button type="button" className="link" onClick={() => void api.undoSection(key).then(x => show(key, x, 'Put back the version before the last save.')).catch(e => setErr(say(e)))}>Undo last save</button>}
        {msg && <span role="status">{msg}</span>}{err && <span className="err" role="alert">{err}</span>}</div></form></div>
}

const StaffTab = ({ me }: { me: Me }) => {
  const none = { name: '', email: '', role: 'editor', password: '' }, [list, setList] = useState<Staff[]>([]), [f, setF] = useState(none), [pw, setPw] = useState({ now: '', next: '' }), [msg, setMsg] = useState(''), [sure, setSure] = useState(0), owner = me.role === 'admin'
  useEffect(() => { if (owner) api.staff().then(setList).catch(e => setMsg(say(e))) }, [])
  return <>{msg && <p role="status">{msg}</p>}
    {owner && <><p><strong>Super Admin</strong> can change everything: pages, destinations, bulk upload, enquiries and staff. <strong>Content Editor</strong> can change packages, blog and gallery only.</p>
      <ul className="rows">{list.map(u => <li key={u.id}><span className="grow">{u.name}, {u.email}</span><span>{u.role === 'admin' ? 'Super Admin' : 'Content Editor'}</span><button className="link" onClick={() => (sure === u.id ? void api.dropStaff(u.id).then(setList).catch(e => setMsg(say(e))) : setSure(u.id))}>{sure === u.id ? 'Yes, remove them' : 'Remove'}</button></li>)}</ul>
      {PREVIEW ? <p>Staff accounts work on the real site. This preview has none.</p> : <><h2>Add someone</h2><form className="mapper" onSubmit={e => { e.preventDefault(); api.addStaff(f).then(l => { setList(l); setF(none); setMsg(`${f.name} can sign in now.`) }).catch(x => setMsg(say(x))) }}>
        <label>Name<input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label><label>Email<input required type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></label><label>Role<select value={f.role} onChange={e => setF({ ...f, role: e.target.value })}><option value="editor">Content Editor</option><option value="admin">Super Admin</option></select></label><label>First password (12 or more)<input required minLength={12} type="password" autoComplete="new-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></label><button className="btn">Add</button></form></>}</>}
    {!PREVIEW && me.email !== 'owner' && <><h2>Change your password</h2><form className="mapper" onSubmit={e => { e.preventDefault(); api.password(pw.now, pw.next).then(() => { setPw({ now: '', next: '' }); setMsg('Password changed.') }).catch(x => setMsg(say(x))) }}><label>Current password<input required type="password" autoComplete="current-password" value={pw.now} onChange={e => setPw({ ...pw, now: e.target.value })} /></label><label>New password (12 or more)<input required minLength={12} type="password" autoComplete="new-password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /></label><button className="btn">Change</button></form></>}</>
}

const Bulk = () => {
  const { content: c, setContent } = useStore(), [kind, setKind] = useState<ImportKind>('packages'), [file, setFile] = useState<{ name: string; rows: string[][] } | null>(null), [map, setMap] = useState<Record<string, number>>({}), [msg, setMsg] = useState(''), [done, setDone] = useState<ImportResult | null>(null), [busy, setBusy] = useState(false)
  const load = (name: string, text: string, k = kind) => { const rows = parseCsv(text); setDone(null); if (rows.length < 2) return setMsg('That file has no rows under its header line.'); if (rows.length > 5001) return setMsg('Split the file: up to 5,000 rows at a time.'); setMsg(''); setFile({ name, rows }); setMap(guess(k, rows[0])) }
  const rows = file ? check(kind, file.rows.slice(1), map, c.destinations) : [], good = rows.filter(r => !r.errors.length), bad = rows.filter(r => r.errors.length)
  const exists = (s: unknown) => (c[kind] as { slug: string }[]).some(x => x.slug === s)
  const run = async () => {
    setBusy(true)
    try {
      const data = good.map(r => r.data), res: ImportResult = PREVIEW ? { added: data.filter(d => !exists(d.slug)).length, updated: data.filter(d => exists(d.slug)).length, failed: [] } : await api.bulk(kind, data)
      if (PREVIEW) setContent(k => ({ ...k, [kind]: [...(k[kind] as { slug: string }[]).map(x => ({ ...x, ...data.find(d => d.slug === x.slug) })), ...data.filter(d => !(k[kind] as { slug: string }[]).some(x => x.slug === d.slug)).map(d => complete(kind, d))] }) as Content); else { const n = await api.content(); setContent(() => n) }
      setDone(res); setFile(null)
    } catch (e) { setMsg(say(e)) } finally { setBusy(false) }
  }
  const sample = () => load('sample-from-old-database.csv', 'title,destination_name,starting_price,no_of_nights,no_of_days,inclusion\nGokarna Beach Escape,Royal Goa,"₹12,499",3,4,Hotel with breakfast|Airport transfers\nMunnar and Alleppey,Royal Kerala,18999,4,5,Houseboat night|All transfers\nGoa Short Trip,Royal Goa,9499,2,3,Hotel with breakfast\nParis Weekend,Royal France,64999,4,5,Hotel\nLeh and Nubra,Royal Ladakh,ask,6,7,Hotel', 'packages')
  return <>
    <p>Bring in data from the old website. Export each table as CSV, drop it here, and check the result before anything is saved.</p>
    <div className="admin-bar"><label>What is in the file?<select value={kind} onChange={e => { const k = e.target.value as ImportKind; setKind(k); setDone(null); if (file) setMap(guess(k, file.rows[0])) }}><option value="packages">Packages</option><option value="destinations">Destinations</option><option value="posts">Blog posts</option></select></label>
      <label>CSV file<input type="file" accept=".csv,text/csv" onChange={e => { const f = e.target.files?.[0]; if (f) void f.text().then(t => load(f.name, t)) }} /></label>
      {PREVIEW ? <button type="button" className="link" onClick={() => { setKind('packages'); sample() }}>Try a sample file</button> : <button type="button" className="link" onClick={() => save(`${kind}-template.csv`, csv([FIELDS[kind].map(f => f.key)]))}>Download a blank template</button>}</div>
    {msg && <p className="err" role="alert">{msg}</p>}{done && <p role="status">Done: {done.added} added, {done.updated} updated{done.failed.length > 0 && `, ${done.failed.length} rejected (${done.failed.slice(0, 3).map(f => f.reason).join('; ')})`}.</p>}
    {file && <>
      <h2>Match the columns in {file.name}</h2><div className="mapper">{FIELDS[kind].map(f => <label key={f.key}>{f.label}{f.need && ' (needed)'}<select value={map[f.key]} onChange={e => setMap({ ...map, [f.key]: +e.target.value })}><option value={-1}>Not in this file</option>{file.rows[0].map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}</select></label>)}</div>
      <h2>{good.length} ready, {bad.length} to fix</h2>
      <div className="scroll"><table><thead><tr><th>Row</th><th>Name</th>{kind === 'packages' && <><th>Destination</th><th>Price</th></>}<th>Result</th></tr></thead><tbody>{[...bad, ...good].slice(0, 100).map(r => <tr key={r.row} className={r.errors.length ? 'bad' : ''}><td>{r.row}</td><td>{String(r.data.name ?? r.data.title)}</td>{kind === 'packages' && <><td>{String(r.data.destination)}</td><td>{Number(r.data.price) ? inr(Number(r.data.price)) : ''}</td></>}<td>{r.errors.length ? r.errors.join('. ') : exists(r.data.slug) ? 'Will update' : 'Will add'}</td></tr>)}</tbody></table></div>
      <p><button className="btn" disabled={!good.length || busy} onClick={() => void run()}>{busy ? 'Importing…' : `Import ${good.length} rows`}</button>{bad.length > 0 && <> Rows with problems are skipped.</>}</p></>}
  </>
}

const TABS = { pages: 'Pages', destinations: 'Destinations', packages: 'Packages', blog: 'Blog', gallery: 'Gallery', enquiries: 'Enquiries', bulk: 'Bulk upload', staff: 'Staff' }
type Tab = keyof typeof TABS
const EDITOR: Tab[] = ['packages', 'blog', 'gallery', 'staff']
export default function Admin() {
  const [me, setMe] = useState<Me | null | undefined>(), [f, setF] = useState({ email: '', pw: '' }), [err, setErr] = useState(''), [tab, setTab] = useState<Tab | null>(null), c = useContent()
  useEffect(() => { void api.me().then(setMe) }, [])
  if (me === undefined) return <div className="wrap admin"><p>Checking your sign-in…</p></div>
  if (!me) return <div className="wrap admin"><h1>Sign in</h1><form className="login" onSubmit={e => { e.preventDefault(); api.login(f.email, f.pw).then(x => { setMe(x); setF({ email: '', pw: '' }); setErr('') }).catch(x => setErr(say(x))) }}><label>Email<input required autoComplete="username" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></label><label>Password<input type="password" required autoComplete="current-password" value={f.pw} onChange={e => setF({ ...f, pw: e.target.value })} /></label>{err && <p className="err" role="alert">{err}</p>}<button className="btn">Sign in</button></form></div>
  const tabs = me.role === 'admin' ? (Object.keys(TABS) as Tab[]) : EDITOR, on = tab && tabs.includes(tab) ? tab : tabs[0]
  return (
    <div className="wrap admin"><div className="sec-head"><h1>Admin</h1><p>{c.destinations.length} destinations, {c.packages.length} packages, {c.posts.length} posts, {c.gallery.length} photos{PREVIEW ? '. In this preview, changes last until you refresh.' : <>. {me.name} <button className="link" onClick={() => void api.logout().then(() => setMe(null))}>Sign out</button></>}</p></div>
      <div className="seasons" role="group" aria-label="Admin section">{tabs.map(t => <button type="button" key={t} aria-pressed={t === on} onClick={() => setTab(t)}>{TABS[t]}</button>)}</div>
      {on === 'pages' && <Pages />}{on === 'destinations' && <Trips key="d" kind="destinations" />}{on === 'packages' && <Trips key="p" kind="packages" />}{on === 'blog' && <Blog />}{on === 'gallery' && <Gallery />}{on === 'enquiries' && <Enquiries />}{on === 'bulk' && <Bulk />}{on === 'staff' && <StaffTab me={me} />}</div>
  )
}

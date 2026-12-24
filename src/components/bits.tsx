import { type ReactNode, useState } from 'react'
import { Link } from 'react-router-dom'
import { type Destination, MONTHS, PREVIEW, type Pack, duration, fromPrice, inr, monthRange, place, url, useBiz, useContent } from '../lib/content'
import { api } from '../lib/api'
import { BgVideo, Rich } from './kit'
import skyFront from '../art/skyline.svg'

/** Photos named w-… are 1400 x 900 with a 720 px copy; the rest are 776 x 576 with a 400 px copy. */
export const isWide = (id?: string | null) => !!id && id.startsWith('w-')
export const Img = ({ id, alt, sizes = '(min-width: 900px) 400px, 92vw', eager }: { id: string; alt: string; sizes?: string; eager?: boolean }) => {
  const own = PREVIEW || /[/:]/.test(id), wide = isWide(id)
  const set = own || id === 'dubai-wide' ? undefined : wide ? `${place(id, true)} 720w, ${place(id)} 1400w` : `${place(id, true)} 400w, ${place(id)} 776w`
  return <img src={place(id)} srcSet={set} sizes={sizes} alt={alt} width={wide ? 1400 : 776} height={wide ? 900 : 576} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
}

export const PackRow = ({ p, d, h = 'h3' }: { p: Pack; d: Destination; h?: 'h2' | 'h3' }) => {
  const H = h
  return (
    <li className="pack">
      <Link to={url.pack(p, d)}>
        <span className="ph"><Img id={p.photo} alt="" sizes="(min-width: 1000px) 400px, (min-width: 600px) 46vw, 92vw" /><span className="pack-where">{d.name}</span></span>
        <H>{p.name}</H>
        <p className="pack-len">{duration(p)}</p>
        <span className="tag"><span>{inr(p.price)} <small>per person</small></span><b>View trip</b></span>
      </Link>
    </li>
  )
}

export const DestGrid = ({ items, h = 'h2' }: { items: Destination[]; h?: 'h2' | 'h3' }) => {
  const c = useContent(), H = h
  return (
    <ul className="dests">
      {items.map((d, i) => {
        const p = fromPrice(c, d.slug)
        return (
          <li key={d.slug}>
            <Link to={url.dest(d)}>
              {d.hero ? <span className="ph"><Img id={d.hero} alt="" eager={i < 2} sizes="(min-width: 1000px) 400px, (min-width: 600px) 46vw, 92vw" /></span> : <span className="ph no-hero"><img src={skyFront} alt="" loading="lazy" /></span>}
              <H>{d.name}</H>
              <p>Best {monthRange(d.months)}. {d.daysMin} to {d.daysMax} days.</p>
              <p className="price">{p ? <><span>from</span> {inr(p)}</> : 'Priced on request'}</p>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export const Faq = ({ items, title = 'Questions people *ask*' }: { items: { q: string; a: string }[]; title?: string }) => (
  <section className="wrap faq"><h2><Rich t={title} /></h2><div>{items.map(x => <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>
)

export const Crumbs = ({ items }: { items: [string, string?][] }) => (
  <nav className="crumbs wrap" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li>{items.map(([n, to]) => <li key={n}>{to ? <Link to={to}>{n}</Link> : <span aria-current="page">{n}</span>}</li>)}</ol></nav>
)

/** A film or a wide photo becomes a full-width cover with the title on it; a smaller photo sits beside the text; with neither, a pink sky. */
export const PageHead = ({ title, children, photo, alt = '', crumbs, video, poster }: { title: string; children?: ReactNode; photo?: string | null; alt?: string; crumbs?: ReactNode; video?: string; poster?: string }) => isWide(photo) || video ? (
  <section className="cover">
    <div className="cover-photo">{poster || !photo ? <BgVideo eager src={video} poster={poster} /> : <><Img id={photo} alt={alt} eager sizes="100vw" />{video && <BgVideo src={video} />}</>}<div className="wrap cover-text">{crumbs}<h1><Rich t={title} /></h1></div></div>
    {children && <div className="wrap cover-more"><div className="head-text">{children}</div></div>}
  </section>
) : (
  <>{crumbs}<section className={`head${photo ? ' has-photo' : ' is-sky'}`}><div className="wrap"><div className="head-text"><h1><Rich t={title} /></h1>{children}</div>{photo && <div className="head-photo"><Img id={photo} alt={alt} eager sizes="(min-width: 900px) 620px, 100vw" /></div>}</div></section></>
)

export const Paras = ({ text, lead }: { text: string; lead?: boolean }) => <>{text.split(/\n{2,}/).filter(Boolean).map((t, i) => <p key={i} className={lead && !i ? 'lead' : undefined}>{t}</p>)}</>

export const Enquiry = ({ title, dest = '', topic }: { title?: string; dest?: string; topic?: string }) => {
  const c = useContent(), biz = useBiz(), h = c.site.home
  const blank = { name: '', phone: '', destination: dest, month: '', travellers: '', message: '', consent: false }
  const [f, setF] = useState(blank), [state, setState] = useState<'idle' | 'busy' | 'done'>('idle'), [err, setErr] = useState('')
  const on = (k: keyof typeof blank) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const text = `Hi Royal Tourism, I am ${f.name || '…'}. ${topic ? `I am asking about ${topic}. ` : ''}${f.destination ? `Destination: ${f.destination}. ` : ''}${f.month ? `Month: ${f.month}. ` : ''}${f.travellers ? `Travellers: ${f.travellers}. ` : ''}${f.message}`.trim()
  const send = () => {
    setErr('')
    if (!/^[+\d][\d\s-]{8,15}$/.test(f.phone.trim())) return setErr('Enter a phone number with at least 10 digits, so we can call you back.')
    setState('busy')
    api.enquire({ ...f, message: topic ? `[${topic}] ${f.message}` : f.message, page: topic ?? dest }).then(() => setState('done')).catch((x: Error) => { setErr(`${x.message} You can also call ${biz.phone}.`); setState('idle') })
  }
  return (
    <section className="ask" id="enquire">
      <BgVideo src={h.askVideoLink} poster={h.askPosterPhoto} />
      <div className="wrap">
        <div className="ask-side">
          <h2><Rich t={title ?? h.enquiryTitle} /></h2>
          <Paras text={h.enquiryText} />
          <p><a href={biz.tel}>{biz.phone}</a>{biz.phone2 && <><br /><a href={biz.tel2}>{biz.phone2}</a></>}</p>
        </div>
        {state === 'done' ? (
          <div className="ask-done" role="status"><h3>{PREVIEW ? 'This is how the thank-you looks' : `Thank you, ${f.name.split(' ')[0]}`}</h3><p>{PREVIEW ? 'This is a preview, so your enquiry was not sent to The Royal Tourism. It does show in the preview admin.' : `We have your enquiry and will call ${f.phone}.`}</p>
            <p><a className="btn" href={biz.wa(text)} target="_blank" rel="noopener">Continue on WhatsApp</a> <button type="button" className="link" onClick={() => { setF(blank); setState('idle') }}>Send another enquiry</button></p></div>
        ) : (
          <form onSubmit={e => { e.preventDefault(); send() }}>
            <label>Your name<input id="q-name" required autoComplete="name" value={f.name} onChange={on('name')} maxLength={80} /></label>
            <label>Phone or WhatsApp<input id="q-phone" required type="tel" autoComplete="tel" value={f.phone} onChange={on('phone')} maxLength={18} /></label>
            <label>Destination<select id="q-dest" value={f.destination} onChange={on('destination')}><option value="">Not sure yet</option>{c.destinations.map(d => <option key={d.slug}>{d.name}</option>)}</select></label>
            <label>Month<select id="q-month" value={f.month} onChange={on('month')}><option value="">Flexible</option>{MONTHS.map(m => <option key={m}>{m}</option>)}</select></label>
            <label className="full">Who is travelling?<input id="q-who" value={f.travellers} onChange={on('travellers')} placeholder="2 adults, 1 child" maxLength={80} /></label>
            <label className="full">Anything else<textarea id="q-msg" rows={3} value={f.message} onChange={on('message')} maxLength={1000} /></label>
            <label className="check full"><input id="q-ok" type="checkbox" required checked={f.consent} onChange={e => setF({ ...f, consent: e.target.checked })} /><span>I agree that The Royal Tourism may use these details to contact me about this trip. <Link to="/privacy-policy">How we use your data</Link></span></label>
            {err && <p className="err full" role="alert">{err}</p>}
            <button className="btn full" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Send enquiry'}</button>
          </form>
        )}
      </div>
    </section>
  )
}

export const Stats = ({ items }: { items: { value: string; label: string }[] }) => items.length ? <ul className="stats">{items.map(s => <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>)}</ul> : null

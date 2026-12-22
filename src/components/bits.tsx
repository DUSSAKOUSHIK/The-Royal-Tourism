import { type ReactNode, useState } from 'react'
import { Link } from 'react-router-dom'
import { type Destination, MONTHS, PREVIEW, type Pack, duration, fromPrice, inr, monthRange, place, url, useBiz, useContent } from '../lib/content'
import { api } from '../lib/api'

export const Img = ({ id, alt, sizes = '(min-width: 900px) 400px, 92vw', eager }: { id: string; alt: string; sizes?: string; eager?: boolean }) => {
  const own = PREVIEW || /[/:]/.test(id)
  return <img src={place(id)} srcSet={own || id === 'dubai-wide' ? undefined : `${place(id, true)} 400w, ${place(id)} 776w`} sizes={sizes} alt={alt} width="776" height="576" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />
}

export const PackRow = ({ p, d, h = 'h3' }: { p: Pack; d: Destination; h?: 'h2' | 'h3' }) => {
  const H = h
  return (
    <li className="pack">
      <Link to={url.pack(p, d)}>
        <Img id={p.photo} alt="" sizes="(min-width: 700px) 220px, 34vw" />
        <div><H>{p.name}</H><p>{duration(p)}</p></div>
        <p className="price"><span>from</span> {inr(p.price)}<small>per person</small></p>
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
          <li key={d.slug} className={d.hero ? '' : 'no-photo'}>
            <Link to={url.dest(d)}>
              {d.hero && <Img id={d.hero} alt="" eager={i < 2} sizes="(min-width: 1000px) 380px, (min-width: 600px) 46vw, 92vw" />}
              <H>{d.name}</H>
              <p>{monthRange(d.months)}, {d.daysMin} to {d.daysMax} days</p>
              <p className="price">{p ? <><span>from</span> {inr(p)}</> : 'Priced on request'}</p>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export const Faq = ({ items, title = 'Questions people ask us' }: { items: { q: string; a: string }[]; title?: string }) => (
  <section className="wrap faq"><h2>{title}</h2><div>{items.map(x => <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>
)

export const Crumbs = ({ items }: { items: [string, string?][] }) => (
  <nav className="crumbs wrap" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li>{items.map(([n, to]) => <li key={n}>{to ? <Link to={to}>{n}</Link> : <span aria-current="page">{n}</span>}</li>)}</ol></nav>
)

export const PageHead = ({ title, children, photo, alt = '' }: { title: string; children?: ReactNode; photo?: string | null; alt?: string }) => (
  <section className={`head${photo ? ' has-photo' : ''}`}><div className="wrap"><div className="head-text"><h1>{title}</h1>{children}</div>{photo && <div className="head-photo"><Img id={photo} alt={alt} eager sizes="(min-width: 900px) 620px, 100vw" /></div>}</div></section>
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
      <div className="wrap">
        <div className="ask-side">
          <h2>{title ?? h.enquiryTitle}</h2>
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

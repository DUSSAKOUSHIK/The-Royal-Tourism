import { renderToPipeableStream } from 'react-dom/server'
import { Writable } from 'node:stream'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'
import type { Content } from './lib/content'
export { DEST_SHAPE, PACK_SHAPE, SITE, conform, okPhoto } from './lib/site'
export { complete } from './lib/bulk'
export { paths, seoFor } from './lib/seo'
export const render = (url: string, data: Content) => new Promise<string>((ok, no) => {
  const out: Buffer[] = []
  const s = renderToPipeableStream(<StaticRouter location={url}><App initial={data} /></StaticRouter>, {
    onAllReady: () => s.pipe(new Writable({ write(b, _, cb) { out.push(Buffer.from(b)); cb() }, final(cb) { ok(Buffer.concat(out).toString()); cb() } })), onError: no,
  })
})

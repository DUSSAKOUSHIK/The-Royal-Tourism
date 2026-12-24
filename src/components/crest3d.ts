import {
  AmbientLight, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, ImageLoader, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PMREMGenerator,
  PerspectiveCamera, Raycaster, SRGBColorSpace, Scene, Shape, type Texture, Vector2, WebGLRenderer, type BufferGeometry,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { QUARTERS, type Pt, bounds, grow, outline, quarter } from '../lib/crest'
import { BODY, FADE, FADE_STOPS, HAND, type Panel, lettering, loadFonts } from './Crest'

export type CrestScene = { setPhotos: (p: Panel[]) => void; setHot: (i: number | null) => void; dispose: () => void }
type Events = { onHover: (i: number | null) => void; onPick: (i: number) => void; onSlow: () => void }

const shape = (p: Pt[]) => new Shape(p.map(([x, y]) => new Vector2(x, y)))

const GAP = 0.036
/** Lay the picture over the piece edge to edge. paint() has already cropped it to the same proportions. */
const coverUv = (g: BufferGeometry, p: Pt[]) => {
  const b = bounds(p), w = b.x1 - b.x0, h = b.y1 - b.y0
  const pos = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - b.x0) / w, (pos.getY(i) - b.y0) / h)
}

/** The photo (cropped like CSS object-fit: cover), the fade and the names, as one picture for quarter i. */
const paint = (img: HTMLImageElement, i: number, p: Panel, boxWidth: number) => {
  const b = bounds(quarter(QUARTERS[i], GAP)), K = 640, cv = document.createElement('canvas'), g = cv.getContext('2d')!
  const w = cv.width = Math.round((b.x1 - b.x0) * K), h = cv.height = Math.round((b.y1 - b.y0) * K)
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k
  g.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih)
  const t = lettering(i, p, boxWidth, true), Y = (y: number) => (b.y1 - y) * K, [from, mid, full] = t.fade
  const fade = g.createLinearGradient(0, Y(from), 0, Y(full)), rgb = new Color(FADE).getHexString()
  ;[0, (from - mid) / (from - full), 1].forEach((o, n) => fade.addColorStop(o, `#${rgb}${Math.round(FADE_STOPS[n] * 255).toString(16).padStart(2, '0')}`))
  g.fillStyle = fade; g.fillRect(0, 0, w, h)
  g.fillStyle = '#fff'; g.textAlign = t.right ? 'left' : 'right'
  const write = (l: { text: string; y: number; size: number }, font: string) => { g.font = font.replace('$', `${l.size * K}px`); g.fillText(l.text, (t.x - b.x0) * K, Y(l.y)) }
  write(t.place, `400 $ ${HAND}`); if (t.spot) write(t.spot, `600 $ ${BODY}`)
  const tx = new CanvasTexture(cv); tx.colorSpace = SRGBColorSpace; tx.anisotropy = 4
  return tx
}

export const createCrest = async (canvas: HTMLCanvasElement, box: HTMLElement, panels: Panel[], ev: Events): Promise<CrestScene | null> => {
  let renderer: WebGLRenderer
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }) } catch { return null }
  const loader = new ImageLoader(), cache = new Map<string, Promise<Texture>>()
  // The small line has a minimum size on screen, so the names are drawn for the width of the box, in steps.
  const step = () => Math.max(200, Math.floor(box.clientWidth / 20) * 20)
  let drawn = step()
  const load = (p: Panel, i: number) => {
    const w = drawn, id = JSON.stringify([i, w, p])
    if (!cache.has(id)) cache.set(id, Promise.all([loader.loadAsync(p.url), loadFonts(p.place + p.spot)]).then(([img]) => paint(img, i, p, w)))
    return cache.get(id)!
  }
  const first = await Promise.all(panels.map(load))

  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 0.1, 30)
  const pm = new PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env; scene.environmentIntensity = 0.42
  scene.add(new AmbientLight(0xffffff, 0.35))
  const sun = new DirectionalLight(0xfff1f5, 1.9); sun.position.set(-2.5, 3.5, 5); scene.add(sun)

  const crest = new Group(); scene.add(crest)
  const enamel = new MeshPhysicalMaterial({ color: new Color('#7a2a6d'), roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 })
  const porcelain = new MeshPhysicalMaterial({ color: new Color('#ffffff'), roughness: 0.4, clearcoat: 0.5, emissive: new Color('#ffffff'), emissiveIntensity: 0.28 })
  const rose = new MeshPhysicalMaterial({ color: new Color('#d9466f'), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 })
  const plate = (by: number, depth: number, z: number, m: MeshPhysicalMaterial) => {
    const mesh = new Mesh(new ExtrudeGeometry(shape(grow(outline(), by)), { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 4 }), m)
    mesh.position.z = z; crest.add(mesh)
  }
  plate(1.085, 0.07, -0.16, enamel); plate(1.045, 0.03, -0.08, porcelain)

  const pieces = QUARTERS.map((q, i) => {
    const pts = quarter(q, GAP), b = bounds(pts), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2
    const geo = new ExtrudeGeometry(shape(pts), { depth: 0.07, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 4 })
    coverUv(geo, pts); geo.translate(-cx, -cy, 0)
    const face = new MeshBasicMaterial({ map: first[i], toneMapped: false })
    const mesh = new Mesh(geo, [face, rose]); mesh.position.set(cx, cy, 0.02); mesh.userData.i = i; crest.add(mesh)
    return { mesh, face, next: null as Texture | null, flip: 0, wait: 0, lift: 0, enter: -0.12 * i }
  })

  const aim = new Vector2(0, 0), pointer = new Vector2(9, 9), ray = new Raycaster()
  let hot: number | null = null, over: number | null = null, shown = true, raf = 0, last = 0, t = 0, seen = 0, slow = 0, faces = panels, current = JSON.stringify(panels), redraw = 0

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false)
    camera.aspect = w / h
    // The canvas is 1.24x the SVG box, so fit 2.6 * 1.24 world units vertically.
    camera.position.set(0, -0.08, (2.6 * 1.24) / 2 / Math.tan((camera.fov * Math.PI) / 360)); camera.updateProjectionMatrix()
    clearTimeout(redraw)
    if (step() !== drawn) redraw = window.setTimeout(() => {
      drawn = step(); const w = drawn, was = current
      faces.forEach((x, i) => void load(x, i).then(tx => { const p = pieces[i]; if (w !== drawn || was !== current || !p) return; if (p.next) p.next = tx; else { p.face.map = tx; p.face.needsUpdate = true } }))
    }, 200)
  }
  const frame = (now: number) => {
    raf = 0
    // Give up and show the SVG if this machine cannot keep about 20 frames a second.
    if (last && now - last < 400 && seen < 90) { seen++; if (seen > 10 && now - last > 50) slow++; if (slow > 25) { stop(); return ev.onSlow() } }
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05); last = now; t += dt
    // A slow sweep of light across the enamel.
    sun.position.set(-2.5 + Math.sin(t * 0.45) * 3.6, 3.5 + Math.cos(t * 0.3), 5)
    const k = 1 - Math.exp(-dt * 6)
    crest.rotation.y += (aim.x * 0.42 + Math.sin(t * 0.55) * 0.16 - 0.1 - crest.rotation.y) * k
    crest.rotation.x += (-aim.y * 0.26 + Math.cos(t * 0.45) * 0.035 - crest.rotation.x) * k
    pieces.forEach((p, i) => {
      p.enter = Math.min(1, p.enter + dt * 1.1)
      const e = p.enter <= 0 ? 0 : 1 - Math.pow(1 - p.enter, 4)
      p.lift += ((hot === i || over === i ? 0.17 : 0) - p.lift) * k
      if (p.next) {
        p.wait -= dt
        if (p.wait <= 0) {
          const before = p.flip; p.flip = Math.min(1, p.flip + dt * 1.7)
          if (before < 0.5 && p.flip >= 0.5) { p.face.map = p.next; p.face.needsUpdate = true }
          if (p.flip === 1) { p.flip = 0; p.next = null }
        }
      }
      const f = p.flip, s = f * f * (3 - 2 * f)
      p.mesh.rotation.y = (s < 0.5 ? s : s - 1) * Math.PI
      p.mesh.position.z = 0.02 + p.lift + Math.sin(f * Math.PI) * 0.5 + (1 - e) * 1.1
    })
    renderer.render(scene, camera); wake()
  }
  const wake = () => { if (!raf && shown && !document.hidden) raf = requestAnimationFrame(frame) }
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects(pieces.map(p => p.mesh))[0]
    return hit ? (hit.object.userData.i as number) : null
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      // A sideways drag on the shield tilts it; CSS touch-action leaves up and down swipes to the page.
      if (e.target !== canvas) return
      const r = canvas.getBoundingClientRect(), unit = (n: number) => Math.max(-1, Math.min(1, n))
      aim.set(unit(((e.clientX - r.left) / r.width) * 2 - 1), unit(1 - ((e.clientY - r.top) / r.height) * 2))
      return
    }
    aim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    const n = e.target === canvas ? pick(e) : null
    if (n !== over) { over = n; canvas.style.cursor = n === null ? '' : 'pointer'; ev.onHover(n) }
  }
  const release = (e: PointerEvent) => { if (e.pointerType === 'touch') aim.set(0, 0) }
  const click = (e: MouseEvent) => { const n = pick(e as PointerEvent); if (n !== null) ev.onPick(n) }
  const ro = new ResizeObserver(size); ro.observe(box)
  const io = new IntersectionObserver(([x]) => { shown = x.isIntersecting; wake() }); io.observe(box)
  addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', release); addEventListener('pointercancel', release); canvas.addEventListener('click', click); document.addEventListener('visibilitychange', wake)
  const stop = () => {
    cancelAnimationFrame(raf); clearTimeout(redraw); shown = false; ro.disconnect(); io.disconnect()
    removeEventListener('pointermove', move); removeEventListener('pointerup', release); removeEventListener('pointercancel', release); canvas.removeEventListener('click', click); document.removeEventListener('visibilitychange', wake)
    crest.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() })
    cache.forEach(p => void p.then(x => x.dispose())); env.dispose(); pm.dispose(); renderer.dispose()
  }
  size(); wake()

  return {
    setHot: i => { hot = i },
    setPhotos: next => {
      const id = JSON.stringify(next)
      if (id === current) return
      current = id; faces = next
      next.forEach((x, i) => void load(x, i).then(tx => { if (current === id && pieces[i]) { const p = pieces[i]; p.next = tx; p.wait = i * 0.09; if (p.flip >= 0.5) p.flip = 1 - p.flip } }))
    },
    dispose: stop,
  }
}

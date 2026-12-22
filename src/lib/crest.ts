/** The Royal Tourism shield, as plain geometry. Shared by the SVG fallback and the 3D version. */
export type Pt = [number, number]
export type Quarter = 'tl' | 'tr' | 'bl' | 'br'
export const QUARTERS: Quarter[] = ['tl', 'tr', 'bl', 'br']
export const SPLIT_Y = 0.1

const cubic = (a: Pt, b: Pt, c: Pt, d: Pt, n: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n, u = 1 - t
    return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as Pt
  })

/** Outline, anticlockwise from the notch at the top centre. y points up. */
export const outline = (): Pt[] => {
  const right: Pt[] = [
    [0, 0.9],
    ...cubic([0, 0.9], [0.16, 1.0], [0.5, 1.02], [0.86, 1.06], 14),
    ...cubic([0.86, 1.06], [0.8, 0.86], [0.96, 0.6], [0.96, 0.2], 16),
    ...cubic([0.96, 0.2], [0.96, -0.5], [0.5, -0.92], [0, -1.24], 26),
  ]
  const left = right.slice(1, -1).reverse().map(([x, y]) => [-x, y] as Pt)
  return [...right, ...left].reverse()
}

const clip = (poly: Pt[], inside: (p: Pt) => boolean, cut: (a: Pt, b: Pt) => Pt): Pt[] => {
  const out: Pt[] = []
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]
    if (inside(p)) out.push(p)
    if (inside(p) !== inside(q)) out.push(cut(p, q))
  })
  return out
}

export const quarter = (q: Quarter, gap = 0.028): Pt[] => {
  const x0 = q[1] === 'l' ? -gap : gap
  const y0 = SPLIT_Y + (q[0] === 't' ? gap : -gap)
  const sx = q[1] === 'l' ? -1 : 1, sy = q[0] === 't' ? 1 : -1
  let p = clip(outline(), v => v[0] * sx >= x0 * sx, (a, b) => {
    const t = (x0 - a[0]) / (b[0] - a[0]); return [x0, a[1] + t * (b[1] - a[1])]
  })
  p = clip(p, v => v[1] * sy >= y0 * sy, (a, b) => {
    const t = (y0 - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), y0]
  })
  return p
}

/** Scale about the visual centre, for the borders round the shield. */
export const grow = (poly: Pt[], by: number): Pt[] => poly.map(([x, y]) => [x * by, (y + 0.05) * by - 0.05])
export const bounds = (p: Pt[]) => {
  const xs = p.map(v => v[0]), ys = p.map(v => v[1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}
export const toPath = (p: Pt[]) => 'M' + p.map(([x, y]) => `${x.toFixed(3)} ${(-y).toFixed(3)}`).join('L') + 'Z'

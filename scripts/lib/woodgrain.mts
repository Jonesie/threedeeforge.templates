import { Manifold, Mesh, type M } from './manifold.mts'
import type { Vec3 } from './types.mts'

/**
 * Realistic wood grain as a shallow relief: growth rings (concentric cylinders round a pith) where the
 * surface cuts through them, with the rings wandering on smooth noise. A flat face over a tilted pith
 * shows the arched "cathedral" figure of flat-sawn timber; a side face shows long lines that bend.
 *
 * The rings are a 3D field in log coordinates (s along the log, n across it, z up), so faces of separate
 * parts that meet show lines that run on from one to the other.
 */
export interface Log {
  /** Ring spacing, mm. */
  spacing: number
  /** Deepest cut, at the latewood edge of each ring, mm. */
  depth: number
  /** Pith position across (n) and height (z) at a point along the log. */
  pith: (s: number) => [number, number]
  seed?: number
}

const hash = (i: number, j: number, k: number, seed: number) => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483587) ^ Math.imul(seed, 144665)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
function noise3(x: number, y: number, z: number, seed: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const f = (t: number) => t * t * (3 - 2 * t)
  const u = f(x - xi), v = f(y - yi), w = f(z - zi)
  let r = 0
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++)
    r += hash(xi + a, yi + b, zi + c, seed) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w)
  return r - 0.5
}
const fbm = (x: number, y: number, z: number, scale: number, seed: number, oct = 4) => {
  let s = 0, amp = 1, sc = scale
  for (let o = 0; o < oct; o++, amp /= 2, sc /= 2) s += amp * noise3(x / sc, y / sc, z / sc, seed + o)
  return s
}

/** How deep to cut at a point given in log coordinates. Mostly near zero, so a face printed on the bed still sits flat. */
export function grainCut(log: Log, s: number, n: number, z: number) {
  const seed = log.seed ?? 11
  const [pn, pz] = log.pith(s)
  // Rings stretch along the fibres (s), so the noise is squashed 4x that way.
  const warp = fbm(s * 0.25, n, z, 6, seed) * 2.4 + fbm(s * 0.25, n, z, 2, seed + 10) * 0.5
  const r = Math.hypot(n - pn, z - pz) + warp
  const f = (((r / log.spacing) % 1) + 1) % 1
  const fibre = fbm(s * 0.08, n * 3, z * 3, 3, seed + 20, 2) * 0.15
  // Slow slope down through the earlywood, a sharp wall back up at the latewood edge.
  const c = log.depth * Math.min(1, Math.max(0, f ** 4 + fibre))
  return 0.02 + c
}

/**
 * A thin slab that, subtracted from a part, cuts grain into one of its faces. `P` and `N` are a grid of
 * points on the face and the outward normals there; `sn` turns a point into log coordinates [s, n, z].
 * The slab runs from the cut depth below the face to 1 mm above it. With `closed`, the first grid index
 * wraps round (a loop of wall).
 */
export function grainCutter(log: Log, P: Vec3[][], N: Vec3[][], sn: (p: Vec3) => Vec3, closed = false): M {
  const I = P.length, J = P[0].length, nv = I * J
  const vp = new Float32Array(nv * 2 * 3)
  for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) {
    const p = P[i][j], nr = N[i][j], [s, n, z] = sn(p), d = grainCut(log, s, n, z), k = (i * J + j) * 3
    for (let a = 0; a < 3; a++) { vp[k + a] = p[a] - nr[a] * d; vp[nv * 3 + k + a] = p[a] + nr[a] }
  }
  const id = (i: number, j: number) => (i % I) * J + j, o = (v: number) => v + nv
  const t: number[] = []
  const I1 = closed ? I : I - 1
  for (let i = 0; i < I1; i++) for (let j = 0; j < J - 1; j++) {
    const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1)
    t.push(a, b, c, a, c, d, o(a), o(c), o(b), o(a), o(d), o(c))
  }
  for (let i = 0; i < I1; i++) {
    let a = id(i, 0), b = id(i + 1, 0)
    t.push(b, a, o(a), b, o(a), o(b))
    const d = id(i, J - 1), c = id(i + 1, J - 1)
    t.push(d, c, o(c), d, o(c), o(d))
  }
  if (!closed) for (let j = 0; j < J - 1; j++) {
    const a = id(0, j), d = id(0, j + 1)
    t.push(a, d, o(d), a, o(d), o(a))
    const b = id(I - 1, j), c = id(I - 1, j + 1)
    t.push(c, b, o(b), c, o(b), o(c))
  }
  // Wind outwards whichever way the grid runs.
  let vol = 0
  for (let q = 0; q < t.length; q += 3) {
    const [x0, y0, z0] = [vp[t[q] * 3], vp[t[q] * 3 + 1], vp[t[q] * 3 + 2]]
    const [x1, y1, z1] = [vp[t[q + 1] * 3], vp[t[q + 1] * 3 + 1], vp[t[q + 1] * 3 + 2]]
    const [x2, y2, z2] = [vp[t[q + 2] * 3], vp[t[q + 2] * 3 + 1], vp[t[q + 2] * 3 + 2]]
    vol += x0 * (y1 * z2 - z1 * y2) - y0 * (x1 * z2 - z1 * x2) + z0 * (x1 * y2 - y1 * x2)
  }
  if (vol < 0) for (let q = 0; q < t.length; q += 3) [t[q + 1], t[q + 2]] = [t[q + 2], t[q + 1]]
  const m = Manifold.ofMesh(new Mesh({ numProp: 3, vertProperties: vp, triVerts: new Uint32Array(t) }))
  if (m.status() !== 'NoError') throw new Error(`grain cutter: ${m.status()}`)
  return m
}

/** Grid of points along a closed 2D outline (resampled to `step`), from z0 to z1, with horizontal outward normals. */
export function wallGrid(poly: [number, number][], step: number, z0: number, z1: number, zStep: number) {
  // Counter-clockwise outline: outward normal of an edge is (dy, -dx).
  const pts: [number, number][] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1])
    const k = Math.max(1, Math.ceil(L / step))
    for (let q = 0; q < k; q++) pts.push([a[0] + ((b[0] - a[0]) * q) / k, a[1] + ((b[1] - a[1]) * q) / k])
  }
  const J = Math.ceil((z1 - z0) / zStep) + 1
  const P: Vec3[][] = [], N: Vec3[][] = []
  for (let i = 0; i < pts.length; i++) {
    const p = pts[(i - 1 + pts.length) % pts.length], c = pts[i], q = pts[(i + 1) % pts.length]
    const e1 = [c[0] - p[0], c[1] - p[1]], e2 = [q[0] - c[0], q[1] - c[1]]
    const l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1
    let nx = e1[1] / l1 + e2[1] / l2, ny = -e1[0] / l1 - e2[0] / l2
    const ln = Math.hypot(nx, ny) || 1
    nx /= ln; ny /= ln
    P.push(Array.from({ length: J }, (_, j) => [c[0], c[1], z0 + ((z1 - z0) * j) / (J - 1)] as Vec3))
    N.push(Array.from({ length: J }, () => [nx, ny, 0] as Vec3))
  }
  return { P, N }
}

import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Zone, Tpl, XY } from '../lib/types.mts'

/**
 * Passive horn speaker (no electronics): a phone stands in a slot over a sound hole, and the
 * sound runs down a straight throat and then a curved, exponentially flaring "trunk" to an open mouth.
 * Two flat prints: a tray (floor and walls, open on top) and a lid carrying the phone dock.
 * Heading +x from the throat, the horn curves left (+y). The lid is laid beside the tray.
 */
const HS = { R: 105, sweep: 130, w0: 16, w1: 64, H: 28, floor: 3, wall: 3, throat: 84, dockH: 36, ledge: 4 }
/**
 * `plain` is Mega Blaster 1. `grain` (Mega Blaster 2) adds wood-grain grooves to the exterior and a third part:
 * a bell that flares in both width and height, printed standing on its mouth.
 */
type HsVariant = 'plain' | 'grain'
const hsCache: Partial<Record<HsVariant, ReturnType<typeof hornSpeakerBuild>>> = {}
const hornSpeakerParts = (v: HsVariant = 'plain') => (hsCache[v] ??= hornSpeakerBuild(v))
function hornSpeakerBuild(variant: HsVariant) {
  const { R, sweep, w0, w1, H, floor, wall, throat, dockH, ledge } = HS
  const Th = (sweep * Math.PI) / 180
  const k = Math.log(w1 / w0) / (R * Th)
  const N = 48
  const left: XY[] = [[-throat, w0 / 2]], right: XY[] = [[-throat, -w0 / 2]]
  for (let i = 0; i <= N; i++) {
    const th = (Th * i) / N, w = w0 * Math.exp(k * R * th)
    const c: XY = [R * Math.sin(th), R * (1 - Math.cos(th))], n: XY = [-Math.sin(th), Math.cos(th)]
    left.push([c[0] + (n[0] * w) / 2, c[1] + (n[1] * w) / 2])
    right.push([c[0] - (n[0] * w) / 2, c[1] - (n[1] * w) / 2])
  }
  // Right edge forward, then left edge back: counter-clockwise.
  const inner = CrossSection.ofPolygons([[...right, ...left.reverse()]])
  const outer = inner.offset(wall, 'Round', 2, 24)
  // Plane across the mouth: everything beyond the end of the horn is cut away, leaving it open.
  const cx = R * Math.sin(Th), cy = R * (1 - Math.cos(Th))
  const cut = Manifold.cube([300, 300, 200]).translate(0, -150, -50).rotate(0, 0, sweep).translate(cx, cy, 0)
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate(x0, y0, z0)
  const grain = variant === 'grain'
  const GD = 0.3 // groove depth
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  let tray = Manifold.extrude(outer, floor + H)
    .subtract(Manifold.extrude(inner, H + 1).translate(0, 0, floor))
  // Horizontal grooves round the outside of the walls (not on the straight throat, where the name goes).
  // The same heights are used on the bell so the lines run on from one to the other.
  const bandZ: [number, number][] = []
  if (grain) for (let i = 0; i < 8; i++) bandZ.push([6 + (21 * (i + rnd() * 0.7)) / 8, 0.5 + rnd() * 0.4])
  const bands = (x0: number) => Manifold.union(bandZ.map(([z, t]) => box(x0, x0 + 500, -250, 250, z, z + t)))
  if (grain)
    tray = tray.subtract(bands(0).intersect(Manifold.extrude(outer, floor + H).subtract(Manifold.extrude(outer.offset(-GD, 'Round', 2, 24), floor + H))))
  tray = tray.subtract(cut)

  // Lid: roof plate plus the dock block over the throat. The phone rests on a ledge in the slot,
  // and a sound hole through the ledge and roof opens into the throat below.
  let plate = Manifold.extrude(outer, 3).subtract(cut)
  if (grain) {
    // Grain along the horn: long thin grooves following the curve, wandering a little, at random
    // fractions of the width. Cut into the plate before the dock block is added, from the arc onwards.
    const L = R * Th, ribbons: CrossSection[] = []
    for (let j = 0; j < 11; j++) {
      const u = -0.85 + (1.7 * j) / 10 + (rnd() - 0.5) * 0.12
      const gw = 0.5 + rnd() * 0.4, ph = rnd() * 6.28
      const s0 = L * rnd() * 0.3, s1 = L * (0.65 + 0.35 * rnd())
      const a: XY[] = [], b: XY[] = []
      for (let i = 0; i <= 60; i++) {
        const s = s0 + ((s1 - s0) * i) / 60, th = s / R, w = w0 * Math.exp(k * s)
        const e = (u * w) / 2 + 1.2 * Math.sin(s * 0.05 + ph) * Math.min(1, w / 30)
        const c: XY = [R * Math.sin(th), R * (1 - Math.cos(th))], n: XY = [-Math.sin(th), Math.cos(th)]
        a.push([c[0] + n[0] * (e - gw / 2), c[1] + n[1] * (e - gw / 2)])
        b.push([c[0] + n[0] * (e + gw / 2), c[1] + n[1] * (e + gw / 2)])
      }
      ribbons.push(CrossSection.ofPolygons([[...a, ...b.reverse()]]))
    }
    plate = plate.subtract(Manifold.extrude(CrossSection.union(ribbons), 1).translate(0, 0, 3 - GD))
  }
  // The lid is a flat roof plate with a ridge on its underside that drops into the channel, 0.3 mm clear of
  // the walls, so it locates itself and gives the glue a wide joint. The ridge stops 2.2 mm short of the
  // mouth so it does not close it. The plate has the sound hole through it. It prints upside down, ridge up.
  const RIDGE_H = 2, RIDGE_T = 1.6, CLEAR = 0.3
  const ridgeCut = cut.translate(-2.2 * Math.cos(Th), -2.2 * Math.sin(Th), 0)
  const ridge = Manifold.extrude(inner.offset(-CLEAR, 'Round', 2, 24).subtract(inner.offset(-CLEAR - RIDGE_T, 'Round', 2, 24)), RIDGE_H)
    .translate(0, 0, -RIDGE_H).subtract(ridgeCut)
  const lidFlipped = Manifold.union(plate.subtract(box(-72, -12, -4, 4, -1, 4)), ridge).rotate(180, 0, 0).translate(0, 0, 3)
  // The phone dock is its own part, glued over the sound hole: the phone rests on a ledge in the slot.
  const dockSolid = box(-85, -1, -11, 11, 0, dockH)
    .subtract(box(-81, -5, -6, 6, ledge, dockH + 1))
    .subtract(box(-72, -12, -4, 4, -1, ledge + 1))
  // Lay the parts out in a row beside the tray.
  const tb = tray.boundingBox(), lf = lidFlipped.boundingBox()
  const lid = lidFlipped.translate(tb.max[0] + 15 - lf.min[0], tb.min[1] - lf.min[1], 0)
  const dock = dockSolid.translate(lid.boundingBox().max[0] + 15 + 85, tb.min[1] + 11, 0)
  const db = dock.boundingBox()

  let bell: M | undefined
  if (grain) {
    // Bell: a straight frustum off the end of the horn that flares in width (to 120) and in height (the
    // roof rises from 31 to 63 over the floor), 3 mm walls, open at both ends. Built along +x from the mouth
    // plane, then stood on its wide end for printing so the walls lean in with no overhang worse than ~22°.
    const Lb = 80, wm = 120, hm = 60
    const iw = (x: number) => w1 + ((wm - w1) * x) / Lb // inner width
    const it = (x: number) => floor + H + ((hm - H) * x) / Lb // inner roof height
    const slab = (x: number, w: number, z0: number, z1: number) => box(x, x + 0.01, -w / 2, w / 2, z0, z1)
    const frustum = (x0: number, x1: number, dw: number, dtop: number, dz0: number) =>
      Manifold.hull([slab(x0, iw(x0) + dw, dz0, it(x0) + dtop), slab(x1, iw(x1) + dw, dz0, it(x1) + dtop)])
    const outerBell = frustum(0, Lb, 2 * wall, wall, 0)
    let shell = outerBell.subtract(frustum(-2, Lb + 2, 0, 0, floor))
    // Grain: lengthwise grooves on the roof and horizontal ones on the sides, in the outer skin only.
    const skin = outerBell.subtract(frustum(-2, Lb + 2, 2 * wall - 2 * GD, wall - GD, -1))
    const strips = Manifold.union(Array.from({ length: 9 }, (_, i) => {
      const yc = -26 + (52 * (i + rnd() * 0.6)) / 9, gw = 0.5 + rnd() * 0.4
      return box(-1, Lb + 1, yc - gw / 2, yc + gw / 2, 0, 200)
    }))
    shell = shell.subtract(strips.intersect(skin)).subtract(bands(-1).intersect(box(-1, Lb + 1, -200, -30, 0, 200).add(box(-1, Lb + 1, 30, 200, 0, 200))).intersect(skin))
    const standing = shell.rotate(0, 90, 0).translate(0, 0, Lb)
    const sb = standing.boundingBox()
    bell = standing.translate(db.max[0] + 15 - sb.min[0], 0, 0)
  }
  return { horn: tray, lid, dock, bell, dockFront: { x: (db.min[0] + db.max[0]) / 2, y: db.min[1], z: dockH / 2 } }
}

export const templates: Tpl[] = [
  {
    id: 'mega-blaster-1',
    name: 'Mega Blaster 1',
    tags: ['desk', 'phone', 'speaker', 'acoustic', 'gift'],
    published: false,
    notes: 'A passive phone speaker with no electronics, like the wooden elephant-trunk ones: the phone stands in a slot on top, its speaker over a sound hole, and the sound runs down a curved horn that flares to an open mouth, which makes it louder and more directional. A name is raised on the front of the phone dock.',
    printInstructions: 'Three prints, no supports. The tray needs a bed of about 230 × 220 mm; a longer or shorter horn changes the sound, so print it as it comes.\n\n**Printing**\n- The tray prints open side up, with its floor on the bed. Use 3 or more perimeters so the walls are stiff and airtight; a rattling wall dulls the sound.\n- The lid is a flat plate with a ridge on its underside. It prints upside down, flat on the bed with the ridge pointing up, so the top face takes the bed finish.\n- The phone dock prints standing as placed. The slot is open at the top, and the small sound hole bridges without supports.\n\n**Assembly**\n- Put a bead of glue or silicone along the top of the tray walls and press the lid on, ridge down. The ridge drops inside the channel and holds the lid in place while the glue sets, and the joint is airtight. Leave the wide mouth at the far end open.\n- Glue the dock onto the lid over the sound hole, with the slot centred on the hole.\n- Stand your phone in the slot with its speaker (usually the bottom edge, on the right) over the sound hole. Turn the music up and stand the mouth towards the room. Phones with the speaker on the back or side work less well.',
    colours: ['#b5835a', '#2c1a0e'],
    parts: [
      { id: 'horn', label: 'Horn tray', colour: 0 },
      { id: 'lid', label: 'Lid', colour: 0 },
      { id: 'dock', label: 'Phone dock', colour: 0 },
    ],
    build: () => {
      const { horn, lid, dock } = hornSpeakerParts()
      return { horn, lid, dock }
    },
    zones: (() => {
      const P = hornSpeakerParts()
      return [
        { id: 'name', label: 'Name on the dock', part: 'dock', colour: 1, origin: [P.dockFront.x, P.dockFront.y, P.dockFront.z], normal: [0, -1, 0], up: [0, 0, 1],
          width: 70, height: 14, mode: 'emboss', depth: 1, maxLines: 1, default: 'Mega Blaster 1' },
      ] as Zone[]
    })(),
  },
  {
    id: 'mega-blaster-2',
    name: 'Mega Blaster 2',
    tags: ['desk', 'phone', 'speaker', 'acoustic', 'gift', 'wood'],
    published: false,
    notes: 'Mega Blaster 1 with a wood-grain finish and a proper bell: a passive phone speaker with no electronics, where the phone stands in a slot over a sound hole and the sound runs down a curved horn into a bell that flares wider and taller to an open mouth. Shallow grain grooves follow the horn along the top, and run round the sides. A name is raised on the front of the phone dock.',
    printInstructions: 'Four prints, no supports. The tray needs a bed of about 230 × 220 mm; the bell stands on its mouth and is about 80 mm tall.\n\n**Printing**\n- The tray prints open side up, with its floor on the bed. Use 3 or more perimeters so the walls are stiff and airtight; a rattling wall dulls the sound.\n- The lid is a flat plate with a ridge on its underside. It prints upside down, flat on the bed with the ridge pointing up, so the grained top face takes the bed finish; use a smooth sheet for a glossy grain.\n- The phone dock prints standing as placed. The slot is open at the top, and the small sound hole bridges without supports.\n- The bell stands on its wide mouth, with the small end up. Its walls lean in by about 20°, so it needs no supports.\n- The grain is 0.3 mm deep and about 0.5 mm wide. Use a 0.4 mm nozzle and 0.12 to 0.2 mm layers to keep it crisp, or a slightly darker or glossy filament so it shows. Silk wood-effect filament looks best.\n\n**Assembly**\n- Put a bead of glue or silicone along the top of the tray walls and press the lid on, ridge down. The ridge drops inside the channel and holds the lid in place while the glue sets, and the joint is airtight.\n- Glue the dock onto the lid over the sound hole, with the slot centred on the hole.\n- Glue the bell onto the end of the tray and lid, small end to the horn, with the floor and sides lined up flush. Leave the wide mouth open.\n- Stand your phone in the slot with its speaker (usually the bottom edge, on the right) over the sound hole, and turn the mouth towards the room. Phones with the speaker on the back or side work less well.',
    colours: ['#b5835a', '#2c1a0e'],
    parts: [
      { id: 'horn', label: 'Horn tray', colour: 0 },
      { id: 'lid', label: 'Lid', colour: 0 },
      { id: 'dock', label: 'Phone dock', colour: 0 },
      { id: 'bell', label: 'Flared bell', colour: 0 },
    ],
    build: () => {
      const { horn, lid, dock, bell } = hornSpeakerParts('grain')
      return { horn, lid, dock, bell: bell! }
    },
    zones: (() => {
      const P = hornSpeakerParts('grain')
      return [
        { id: 'name', label: 'Name on the dock', part: 'dock', colour: 1, origin: [P.dockFront.x, P.dockFront.y, P.dockFront.z], normal: [0, -1, 0], up: [0, 0, 1],
          width: 70, height: 14, mode: 'emboss', depth: 1, maxLines: 1, default: 'Mega Blaster 2' },
      ] as Zone[]
    })(),
  },
]

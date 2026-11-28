import { Manifold, CrossSection } from '../lib/manifold.mts'
import { roundedRect } from '../lib/geom.mts'
import type { Zone, Tpl, XY, Vec3 } from '../lib/types.mts'

/**
 * The headphone stand: a tall hollow loop that stands on a weighted box base.
 *
 * Loop: 80 wide, 200 tall, 50 deep, a 14 mm wall all round, a flat foot cut off the bottom and
 * a solid 20 mm foot with two 8 mm peg holes lined up front to back. An 8 mm channel runs up one
 * side, over the top and down the other, stopping 35 mm above the foot; it is open at the rear so an
 * LED strip (standing on edge, so it bends round the loop) slides in from the back. A 3 mm groove
 * cut in the front face leaves a 0.8 mm skin over the channel, which glows. The front face's outer and
 * inner edges are rounded (2 mm radius). The loop prints on its
 * front face with the open channel facing up, so it needs no supports.
 *
 * Base: a sloped-sided box, in three pieces that are glued together: a shell (floor and the two
 * sloped side walls, open top, front and rear, so a weight can be dropped in), a top plate carrying
 * the two pegs, and a front plate that covers the whole sloped front and carries the text. The
 * pieces are cut out of one solid, so the joins are mitred and the assembled base has no gaps.
 */
const HS_LOOP = { w: 80, h: 200, d: 50, wall: 14, foot: 20, rise: 34, chan: 8, chanEnd: 35, groove: 3, skin: 0.8, front: 4, round: 2 }
const HS_BASE = { wBot: 120, wTop: 96, d: 90, h: 30, run: 12, wallT: 4, floor: 3, lidT: 4, frontT: 4, pegY: [35, 65], pegR: 4, pegH: 11, holeClear: 0.2, holeDepth: 12 }
function headphoneStandParts() {
  const L = HS_LOOP, B = HS_BASE
  const R = L.w / 2
  const circ = (r: number, y: number) => CrossSection.circle(r, 128).translate(0, y)
  const stadium = (r: number, yLo: number, yHi: number) =>
    CrossSection.union([circ(r, yLo), circ(r, yHi), CrossSection.square([2 * r, yHi - yLo]).translate(-r, yLo)])
  // Loop outline in (x, y), y = 0 on the flat foot, built in the print frame: z = 0 is the front face (on the bed).
  const outer = stadium(R, L.rise, L.h - R).intersect(CrossSection.square([L.w, L.h]).translate(-R, 0))
  const inner = stadium(R - L.wall, L.foot + R - L.wall, L.h - R)
  // A band of width rOut - rIn that follows the loop's centre line: up the left, over the top, down the right.
  const band = (rIn: number, rOut: number) => {
    const topArc = CrossSection.circle(rOut, 128).subtract(CrossSection.circle(rIn, 128)).translate(0, L.h - R)
      .intersect(CrossSection.square([2 * rOut + 2, 100]).translate(-rOut - 1, L.h - R))
    const leg = (x: number) => CrossSection.square([rOut - rIn, L.h - R - L.chanEnd + 0.5]).translate(x, L.chanEnd)
    return CrossSection.union([topArc, leg(rIn), leg(-rOut)])
  }
  const mid = R - L.wall / 2
  const channel = Manifold.extrude(band(mid - L.chan / 2, mid + L.chan / 2), L.d + 2 - L.front).translate(0, 0, L.front)
  const grooveDepth = L.front - L.skin
  const groove = Manifold.extrude(band(mid - L.groove / 2, mid + L.groove / 2), grooveDepth + 1).translate(0, 0, -1)
  // Peg holes, lined up front to back in the foot, matching the pegs on the base top.
  const loopZ0 = (L.d - (B.pegY[1] - B.pegY[0])) / 2 // z of the first hole, from the front
  const holes = B.pegY.map((py) => Manifold.cylinder(B.holeDepth + 1, B.pegR + B.holeClear, B.pegR + B.holeClear, 48)
    .rotate([-90, 0, 0]).translate(0, -1, loopZ0 + (py - B.pegY[0])))
  // The front face's outer and inner edges are rounded: the body is stacked in print-layer slabs, each stepped in at
  // the outer edge and out at the inner edge by the quarter circle's profile (the front face is at z = 0, on the bed).
  const fr = L.round, steps = Math.round(fr / 0.2)
  const body = Manifold.union([
    Manifold.extrude(outer.subtract(inner), L.d - fr).translate(0, 0, fr),
    ...Array.from({ length: steps }, (_, j) => {
      const inset = fr - Math.sqrt(fr * fr - (fr - ((j + 0.5) * fr) / steps) ** 2)
      return Manifold.extrude(outer.offset(-inset, 'Round', 2, 128).subtract(inner.offset(inset, 'Round', 2, 128)), fr / steps + 0.001)
        .translate(0, 0, (j * fr) / steps)
    }),
  ])
  const loop = body.subtract(channel).subtract(groove).subtract(Manifold.union(holes))

  // Base, in its assembled frame: x across, y front (0) to rear, z up.
  const hw = B.wBot / 2, tw = B.wTop / 2
  const S = Manifold.hull([[-hw, 0, 0], [hw, 0, 0], [hw, B.d, 0], [-hw, B.d, 0], [-tw, B.run, B.h], [tw, B.run, B.h], [tw, B.d, B.h], [-tw, B.d, B.h]])
  // The front plate is the slab of S within frontT (measured square to the sloped front) of the front face.
  const lean = Math.atan2(B.run, B.h) // the front slopes back by this much from vertical
  const slab = Manifold.cube([400, B.frontT, 400]).translate(-200, 0, -200).rotate([-lean * 180 / Math.PI, 0, 0])
  const lid = Manifold.cube([400, 400, 20]).translate(-200, -200, B.h - B.lidT)
  const side = (hw - tw) / B.h // horizontal run per mm of height on each side
  const wallH = B.wallT * Math.sqrt(1 + side * side) // horizontal thickness of a sloped wall
  const xh = (z: number) => hw - side * z - wallH
  const cavity = Manifold.hull([-1, 1].flatMap((s) => [B.floor, B.h + 1].flatMap((z) =>
    [[s * xh(z), -20, z], [s * xh(z), B.d + 10, z]] as [number, number, number][])))
  const front = S.intersect(slab)
  const shell = S.subtract(slab).subtract(lid).subtract(cavity)
  const pegs = B.pegY.map((py) => Manifold.cylinder(B.pegH + 1, B.pegR, B.pegR, 48).translate(0, py, B.h - 1))
  const top = Manifold.union(S.intersect(lid).subtract(slab), ...pegs)

  // Lay everything flat on one plate, no overlaps: the loop on the left, the base pieces stacked in a column.
  const place = (m: M, cx: number, yMin: number) => {
    const bb = m.boundingBox()
    const dx = cx - (bb.min[0] + bb.max[0]) / 2, dy = yMin - bb.min[1], dz = -bb.min[2]
    return { solid: m.translate(dx, dy, dz), dx, dy, dz, h: bb.max[2] - bb.min[2] }
  }
  const LOOP_X = -63, COL_X = 43
  const loopP = place(loop, LOOP_X, -100)
  const shellP = place(shell, COL_X, -106)
  const topP = place(top, COL_X, -10)
  // The front plate lies on its inner face with the sloped front face up, text reading up the slope.
  const tilt = -Math.atan2(B.h, B.run) * 180 / Math.PI
  const frontRot = front.rotate([tilt, 0, 0])
  const frontP = place(frontRot, COL_X, 74)
  const sin = Math.sin(tilt * Math.PI / 180), cos = Math.cos(tilt * Math.PI / 180)
  const faceY = (y: number, z: number) => y * cos - z * sin // where a point on the sloped face lands, before placing
  const faceCentreY = (faceY(0, 0) + faceY(B.run, B.h)) / 2 + frontP.dy
  return { loop: loopP.solid, base: shellP.solid, top: topP.solid, front: frontP.solid, frontX: COL_X, frontY: faceCentreY, frontZ: frontP.h }
}

export const templates: Tpl[] = [
  {
    id: 'headphone-stand',
    name: 'Headphone Stand',
    tags: ['desk', 'headphones', 'led', 'gift'],
    published: false,
    notes: 'A tall loop headphone stand that lights up: the loop is hollow with an open back for an LED strip, and a groove down its rounded front glows through a thin skin. It stands on a weighted, sloped box base with a text plate across the front.',
    printInstructions: 'Four flat prints, no supports, all as placed. The plate needs a bed of about 215 × 215 mm.\n\n**Printing**\n- The loop lies on its front face, with the open channel facing up. Print it in white or natural filament so the groove glows, at 0.2 mm or 0.16 mm layers so the 0.8 mm skin over the channel is whole layers. The rounded front edges start on the bed, so the first few layers step out a little each time; keep the part cooling fan on.\n- The base shell lies on its floor, open side up, and the top plate lies with its pegs facing up.\n- The front plate lies with its text face up.\n\n**LED strip**\n- Use a strip no wider than 10 mm. Stand it on its edge in the channel and slide it in from the open back, so it can bend round the loop. The channel stops 35 mm above the foot, so run the lead out of the rear. The strip shines sideways inside the channel and the light comes out through the thin skin at the front groove.\n\n**Assembly**\n- Drop a weight into the shell through the open top or rear, such as a steel plate or a roll of coins, then glue on the top plate.\n- Glue the front plate over the whole sloped front. The pieces are cut from one solid, so the joins close up with no gaps.\n- Push the loop onto the two pegs. They are a friction fit; add a dot of glue if you want it permanent.',
    colours: ['#2c3e50', '#f4f4f0'],
    parts: [
      { id: 'loop', label: 'Loop, hollow for LED strip', colour: 1 },
      { id: 'base', label: 'Base shell', colour: 0 },
      { id: 'top', label: 'Base top with pegs', colour: 0 },
      { id: 'front', label: 'Front plate', colour: 0 },
    ],
    build: () => {
      const { loop, base, top, front } = headphoneStandParts()
      return { loop, base, top, front }
    },
    zones: (() => {
      const P = headphoneStandParts()
      return [
        { id: 'front', label: 'Front plate', part: 'front', colour: 1, origin: [P.frontX, P.frontY, P.frontZ], normal: [0, 0, 1], up: [0, 1, 0],
          width: 90, height: 22, mode: 'engrave', depth: 1, maxLines: 3, default: 'Headphones' },
      ] as Zone[]
    })(),
  },
]

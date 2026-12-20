import { Manifold, CrossSection, type M } from '../lib/manifold.mts'
import type { Tpl, XY, Vec3 } from '../lib/types.mts'

/**
 * Stand for the M-VAVE FM-1 synth, tilted 35 degrees (ported from the OpenSCAD original).
 * A hollow triangular tube: the synth rests on its own rubber feet on the sloping deck, and
 * a small lip along the front stops it sliding off. The back edge sits flush with the top of the
 * stand, so nothing blocks the USB-C and 3.5 mm sockets. (The original's three locating pegs are left out.)
 *
 * Modelled standing up (x = left to right, y = front to back, z = up), then laid on its left end
 * to print: every wall is vertical, so it needs no supports.
 */
const FM1 = {
  w: 161.5, d: 96.5, feetH: 3.5, // synth body, and how far its rubber feet stick out
  angle: 35, deckT: 4, floorT: 3, rearT: 3, lipH: 5, lipT: 3, lipClear: 1, window: 28,
}
function fm1Stand() {
  const F = FM1
  const ca = Math.cos((F.angle * Math.PI) / 180), sa = Math.sin((F.angle * Math.PI) / 180)
  const sFront = -(F.lipClear + F.lipT)
  const lift = -(sFront * sa - F.deckT * ca) // puts the lowest point of the deck on the desk
  // Deck frame (s up the slope, n out of the deck) to world (y, z).
  const w = (s: number, n: number): XY => [s * ca - n * sa, s * sa + n * ca + lift]
  const onDeck = (m: M) => m.rotate([F.angle, 0, 0]).translate(0, 0, lift)
  const [yBack, zBack] = w(F.d, 0)
  const yr = yBack - F.rearT
  const s1 = (F.floorT - lift + F.deckT * ca) / sa, s2 = (yr - F.deckT * sa) / ca
  const zTop = w(s2, -F.deckT)[1] // where the back wall meets the underside of the deck

  const outer = new CrossSection([[[w(sFront, -F.deckT)[0], 0], [yBack, 0], [yBack, zBack], w(sFront, 0)]], 'NonZero')
  const inner = new CrossSection([[w(s1, -F.deckT), [yr, F.floorT], w(s2, -F.deckT)]], 'NonZero')
  const tube = Manifold.extrude(outer.subtract(inner), F.w).rotate([90, 0, 90])
  const lip = Manifold.cube([F.w, F.lipT, F.feetH + F.lipH]).translate(0, sFront, -0.01)

  // Diamond cut-outs point along x, so they print without supports.
  const diamond = (hy: number, t: number) =>
    Manifold.extrude(new CrossSection([[[-F.window, 0], [0, -hy], [F.window, 0], [0, hy]]], 'NonZero'), t)
  const zMid = (F.floorT + zTop) / 2, hz = (zTop - F.floorT) / 2 - 8
  const cuts = [F.w / 4, (3 * F.w) / 4].flatMap((x) => [
    onDeck(diamond(F.window, F.deckT + 2).translate(x, F.d / 2, -F.deckT - 1)),
    diamond(yBack / 2 - 14, F.floorT + 2).translate(x, yBack / 2 + 2, -1),
    diamond(hz, F.rearT + 2).rotate([-90, 0, 0]).translate(x, yr - 1, zMid),
  ])
  const standing = Manifold.union([tube, onDeck(lip)]).subtract(Manifold.union(cuts))

  // Lay it on its left end, centred on the bed: (x, y, z) -> (-z, y, x).
  const laid = standing.rotate([0, -90, 0])
  const b = laid.boundingBox()
  const dx = -(b.min[0] + b.max[0]) / 2, dy = -(b.min[1] + b.max[1]) / 2
  // Centre of the plain band across the back wall, between the cut-outs and the top edge.
  const nameAt: Vec3 = [-(zMid + hz + zBack) / 2 + dx, yBack + dy, F.w / 2]
  return { stand: laid.translate(dx, dy, -b.min[2]), nameAt }
}

export const templates: Tpl[] = [
  {
    id: 'fm1-stand',
    name: 'FM-1 Synth Stand',
    tags: ['desk', 'music', 'synth', 'stand'],
    published: false,
    notes: 'A 35° desk stand for the M-VAVE FM-1 synth. The synth rests on its own rubber feet and a lip along the front stops it sliding off. The back edge is flush with the stand, so the USB-C and audio sockets stay clear. A name is engraved across the back.',
    printInstructions: 'One print, no supports, standing on its end as placed. It is about 162 mm tall.\n\n**Printing**\n- Keep it on its end: every wall is then vertical and the cut-outs print cleanly. Leave supports OFF.\n- Add a brim, since it is tall for its footprint.\n- Use 3 or more perimeters so the lip is strong.\n\n**Fit**\n- Made for a body of 161.5 × 96.5 mm with rubber feet 3.5 mm high. Check yours against these sizes before printing.\n\n**Use**\n- Sit the synth on the deck with its front edge against the lip.',
    colours: ['#2c3e50', '#f4f4f0'],
    build: () => fm1Stand().stand,
    zones: [
      { id: 'name', label: 'Name on the back', colour: 1, origin: fm1Stand().nameAt, normal: [0, 1, 0], up: [-1, 0, 0],
        width: 140, height: 10, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'FM-1' },
    ],
  },
]

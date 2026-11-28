import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Tpl, XY } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'bento-box',
    name: 'Bento Box',
    tags: ['lunch', 'bento', 'box', 'school', 'storage'],
    notes: 'A 190 x 120 x 40 mm bento box: a black shell and lid with a subtle wave pattern engraved around the outside, and four removable white inserts — one large compartment and three small ones. Friction-fit lid, no hardware.',
    printInstructions: '**Printing**\n- Print the shell and lid in black and the inserts in white. Everything prints as placed, no supports.\n- The inserts are shown seated in the shell; each prints on its own, flat on the bed, and drops in with 0.3 mm clearance. They stand well below the rim so the lid clears them.\n- The lid prints face up: its flat top is the finished face, with the name and adornment embossed 0.8 mm proud of it in white, so print the name and adornment in white (a colour change, or a second object).\n- Underneath is a solid plug that drops inside the shell walls with 0.25 mm clearance, through a 45-degree chamfer so there is no overhang to support. The chamfer seats on the shell rim and centres the lid. If the plug is too tight or too loose, scale the lid by a percent either way.\n\n**Food safety**\n- Best for dry, cold food (sandwiches, fruit, crackers, snacks). It is not watertight, and 3D-printed layer lines can trap moisture and bacteria, so keep wet or hot food out, or put it in a silicone cup.\n- Print in PETG (PLA softens in a hot car or dishwasher). Look for a filament that states it is food-contact safe.\n- Use a stainless-steel nozzle rather than the standard brass one, since brass can contain lead.\n- Hand-wash only, dry thoroughly, and replace the box if the surface becomes scratched or stained. Lining it with baking paper helps keep it clean.',
    // Shell: plain tray. Inserts: thin-walled open boxes that tile the cavity
    // (large on the left, three small in a column on the right), each
    // clipped to the shell's rounded cavity so the corners nest.
    parts: [
      { id: 'shell', label: 'Shell', colour: 0 },
      { id: 'lid', label: 'Lid', colour: 0 },
      { id: 'insert-main', label: 'Main compartment', colour: 1 },
      { id: 'insert-1', label: 'Small compartment 1', colour: 1 },
      { id: 'insert-2', label: 'Small compartment 2', colour: 1 },
      { id: 'insert-3', label: 'Small compartment 3', colour: 1 },
    ],
    colours: ['#1a1a1a', '#f4f4f0'],
    build: () => {
      const W = 190, D = 120, R = 12, WALL = 2.4, FLOOR = 2.4, H = 40
      const PLUG_H = 3.5, CLEAR = 0.25
      const INS_WALL = 1.6, INS_FLOOR = 1.6, INS_H = 30, INS_GAP = 0.3, INS_SEAT = 0.1
      const LY = D + 10
      const outline = roundedRect(W, D, R)
      const inner = roundedRect(W - 2 * WALL, D - 2 * WALL, R - WALL)
      let shell = Manifold.extrude(outline, H).subtract(Manifold.extrude(inner, H).translate(0, 0, FLOOR))

      // Seigaiha (overlapping waves) engraved 0.5 mm into the four outer walls: each
      // wave is three concentric rings, drawn top row first so the rows below cover
      // the ones above, which leaves the classic fan of arches. Rows are R/2 apart,
      // alternate rows shifted by R. Kept inside the straight part of each wall.
      const WAVE_R = 8, RING_W = 0.7, WAVE_DEPTH = 0.5, BAND_Z0 = 4, BAND_Z1 = H - 4
      const seigaiha = (len: number, hh: number) => {
        const centres: XY[] = []
        for (let j = 0, y = hh / 2 + WAVE_R / 2; y > -hh / 2 - WAVE_R; j++, y -= WAVE_R / 2)
          for (let x = -len / 2 - WAVE_R * 2 + (j % 2) * WAVE_R; x < len / 2 + WAVE_R * 2; x += WAVE_R * 2) centres.push([x, y])
        const rings = (r: number) => CrossSection.union([1, 0.72, 0.44].map((k) =>
          CrossSection.circle(WAVE_R * k, 48).subtract(CrossSection.circle(WAVE_R * k - RING_W, 48))))
        const unit = rings(WAVE_R)
        const waves = centres.map(([x, y], i) => {
          const later = centres.slice(i + 1).filter(([qx, qy]) => Math.hypot(qx - x, qy - y) < 2 * WAVE_R)
            .map(([qx, qy]) => CrossSection.circle(WAVE_R, 48).translate(qx - x, qy - y))
          const visible = later.length ? unit.subtract(CrossSection.union(later)) : unit
          return visible.translate(x, y)
        })
        return CrossSection.union(waves).intersect(roundedRect(len, hh, 1))
      }
      const bandH = BAND_Z1 - BAND_Z0
      const onWall = (len: number, rotZ: number, dist: number) =>
        Manifold.extrude(seigaiha(len, bandH), WAVE_DEPTH + 0.01).rotate(90, 0, 0).translate(0, WAVE_DEPTH, (BAND_Z0 + BAND_Z1) / 2)
          .translate(0, -dist - 0.01, 0).rotate(0, 0, rotZ)
      for (const [len, rot, dist] of [[150, 0, D / 2], [150, 180, D / 2], [88, 90, W / 2], [88, -90, W / 2]] as [number, number, number][])
        shell = shell.subtract(onWall(len, rot, dist))
      // Lid, printed face up: a solid plug that drops inside the shell walls, a 45 deg
      // chamfer out to the shell's outline (so the overhang needs no supports and the
      // lid self-centres on the rim), then a thin flange carrying the embossed text.
      const plug = inner.offset(-CLEAR, 'Round', 2, 32)
      const CHAMFER = WALL + CLEAR, FLANGE = 1.5
      const LID_H = PLUG_H + CHAMFER + FLANGE
      const lid = Manifold.union([
        Manifold.extrude(plug, PLUG_H + 0.01),
        Manifold.hull([
          Manifold.extrude(plug, 0.01).translate(0, 0, PLUG_H),
          Manifold.extrude(outline, 0.01).translate(0, 0, PLUG_H + CHAMFER),
        ]),
        Manifold.extrude(outline, FLANGE).translate(0, 0, PLUG_H + CHAMFER),
      ]).translate(0, LY, 0)

      // Insert footprints: cavity shrunk by INS_GAP, cut into a left block and
      // a right column of three, with INS_GAP * 1.3 between neighbours.
      const cav = inner.offset(-INS_GAP, 'Round', 2, 32)
      const cx0 = -(W / 2 - WALL) + INS_GAP, cx1 = -cx0
      const cy0 = -(D / 2 - WALL) + INS_GAP, cy1 = -cy0
      const SEP = INS_GAP * 1.3, SPLIT = 18                      // large block ends at x = SPLIT
      const cell = (x0: number, x1: number, y0: number, y1: number) =>
        roundedRect(x1 - x0, y1 - y0, 2).translate((x0 + x1) / 2, (y0 + y1) / 2).intersect(cav)
      const smallH = (cy1 - cy0 - 2 * SEP) / 3
      const cells = [
        cell(cx0, SPLIT - SEP / 2, cy0, cy1),
        ...[0, 1, 2].map((i) => cell(SPLIT + SEP / 2, cx1, cy0 + i * (smallH + SEP), cy0 + i * (smallH + SEP) + smallH)),
      ]
      const box = (c: CrossSection) =>
        Manifold.extrude(c, INS_H).subtract(Manifold.extrude(c.offset(-INS_WALL, 'Round', 2, 24), INS_H).translate(0, 0, INS_FLOOR))
          .translate(0, 0, FLOOR + INS_SEAT)
      return {
        shell, lid,
        'insert-main': box(cells[0]), 'insert-1': box(cells[1]), 'insert-2': box(cells[2]), 'insert-3': box(cells[3]),
      }
    },
    zones: [
      // Lid top face (z = 7.65, face up), centred on y = 130 (D + 10). Embossed: it
      // stands 0.8 mm proud of the flange, in colour 1 (white), so it prints as a separate
      // white object on the black lid. Fredoka rather than the default
      // serif so thin strokes stay printable.
      { id: 'line1', label: 'Name', part: 'lid', origin: [-25, 144, 7.65], normal: [0, 0, 1], up: [0, 1, 0],
        width: 105, height: 30, colour: 1, mode: 'emboss', depth: 0.8, maxLines: 1, default: 'Charlie', font: 'Fredoka' },
      { id: 'line2', label: 'Subtitle', part: 'lid', origin: [-25, 116, 7.65], normal: [0, 0, 1], up: [0, 1, 0],
        width: 105, height: 16, colour: 1, mode: 'emboss', depth: 0.8, maxLines: 2, default: 'bento time', font: 'Fredoka' },
      { id: 'icon', label: 'Adornment', kind: 'symbol', part: 'lid', origin: [60, 130, 7.65], normal: [0, 0, 1], up: [0, 1, 0],
        width: 40, height: 40, colour: 1, mode: 'emboss', depth: 0.8, maxLines: 1, default: 'trout' },
    ],
  },
]

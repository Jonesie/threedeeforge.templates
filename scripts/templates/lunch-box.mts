import { Manifold } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'lunch-box',
    name: 'Lunch Box',
    tags: ['lunch', 'box', 'school', 'storage'],
    notes: 'A 170 x 115 x 50 mm lunch box with a divider wall and a friction-fit lid — no hinge, no hardware.',
    printInstructions: '**Printing**\n- Print both parts as placed, no supports.\n- The lid prints face up: its flat top is the finished face, with the name and adornment embossed 0.8 mm proud of it as part of the same object, so there is nothing to swap or paint.\n- Underneath is a solid plug that drops inside the box walls with 0.25 mm clearance, through a 45-degree chamfer so there is no overhang to support. The chamfer seats on the box rim and centres the lid. If the plug is too tight or too loose, scale the lid by a percent either way.\n\n**Food safety**\n- Best for dry, cold food (sandwiches, fruit, crackers, snacks). It is not watertight, and 3D-printed layer lines can trap moisture and bacteria, so keep wet or hot food out, or put it in a silicone cup.\n- Print in PETG (PLA softens in a hot car or dishwasher). Look for a filament that states it is food-contact safe.\n- Use a stainless-steel nozzle rather than the standard brass one, since brass can contain lead.\n- Hand-wash only, dry thoroughly, and replace the box if the surface becomes scratched or stained. Lining it with baking paper helps keep it clean.',
    // Base: rounded tray with a divider 30 mm left of centre, 5 mm short of
    // the rim so the lid plug clears it. Lid: solid plug, 45 degree chamfer
    // and a thin flange, printed face up, placed behind the base.
    parts: [
      { id: 'base', label: 'Box', colour: 0 },
      { id: 'lid', label: 'Lid', colour: 0 },
    ],
    colours: ['#2980b9', '#f4f4f0'],
    build: () => {
      const W = 170, D = 115, R = 12, WALL = 2.4, FLOOR = 2.4, H = 50
      const PLUG_H = 3.5, CLEAR = 0.25
      const DIV_X = -30, DIV_T = 2
      const LY = D + 10                  // lid sits behind the base, clear of it
      const outline = roundedRect(W, D, R)
      const inner = roundedRect(W - 2 * WALL, D - 2 * WALL, R - WALL)
      const base = Manifold.extrude(outline, H)
        .subtract(Manifold.extrude(inner, H).translate(0, 0, FLOOR))
        .add(Manifold.cube([DIV_T, D - WALL, H - 5], false).translate(DIV_X - DIV_T / 2, -(D - WALL) / 2, 0))
      // Lid, printed face up: a solid plug that drops inside the walls, a 45 deg chamfer
      // out to the box's outline (so the overhang needs no supports and the lid
      // self-centres on the rim), then a thin flange carrying the embossed text.
      const plug = inner.offset(-CLEAR, 'Round', 2, 32)
      const CHAMFER = WALL + CLEAR, FLANGE = 1.5
      const lid = Manifold.union([
        Manifold.extrude(plug, PLUG_H + 0.01),
        Manifold.hull([
          Manifold.extrude(plug, 0.01).translate(0, 0, PLUG_H),
          Manifold.extrude(outline, 0.01).translate(0, 0, PLUG_H + CHAMFER),
        ]),
        Manifold.extrude(outline, FLANGE).translate(0, 0, PLUG_H + CHAMFER),
      ]).translate(0, LY, 0)
      return { base, lid }
    },
    zones: [
      // Lid top face (z = 7.65, face up), centred on y = 125 (D + 10). Embossed 0.8 mm
      // proud and deliberately no `colour`, so the text is part of the lid object.
      // Fredoka rather than the default serif so thin strokes stay printable.
      { id: 'line1', label: 'Name', part: 'lid', origin: [-20, 139, 7.65], normal: [0, 0, 1], up: [0, 1, 0],
        width: 100, height: 30, mode: 'emboss', depth: 0.8, maxLines: 1, default: 'Charlie', font: 'Fredoka' },
      { id: 'line2', label: 'Subtitle', part: 'lid', origin: [-20, 111, 7.65], normal: [0, 0, 1], up: [0, 1, 0],
        width: 100, height: 16, mode: 'emboss', depth: 0.8, maxLines: 2, default: 'lunch time', font: 'Fredoka' },
      { id: 'icon', label: 'Adornment', kind: 'symbol', part: 'lid', origin: [55, 125, 7.65], normal: [0, 0, 1], up: [0, 1, 0],
        width: 40, height: 40, mode: 'emboss', depth: 0.8, maxLines: 1, default: 'star' },
    ],
  },
]

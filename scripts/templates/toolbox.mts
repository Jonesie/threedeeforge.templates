import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'toolbox',
    name: 'Toolbox',
    tags: ['toolbox', 'tools', 'storage', 'workshop'],
    notes: 'An open carry-all tray with a tall tent-shaped plate at each end, a long front compartment and three small ones behind it. The handle snaps into the end plates — no nuts, glue or hardware — and swings freely, so the box hangs level.',
    printInstructions: '**Printing**\n- Print the box as placed, no supports.\n- Print the handle as placed too, lying on its side: the flat on its underside is the bed contact, and the split pins at each end print with their layers running along them, which is the strong direction.\n- Use PETG or tougher; PLA pins can crack when you snap them in.\n\n**Fitting the handle**\n- Push each pin into its hole until the barb clicks through, one end at a time.\n- To remove, squeeze the two halves of a pin together with pliers and pull.\n- The pins carry the full weight of the box, so keep loads reasonable (a few kilos of hand tools is fine, not a bag of bricks).\n\n**Text and colour**\n- The name and adornment are engraved into the front wall; fill them with a second colour for an inlay.',
    parts: [
      { id: 'base', label: 'Box', colour: 0 },
      { id: 'handle', label: 'Handle', colour: 1 },
    ],
    colours: ['#c0392b', '#2c3e50'],
    build: () => {
      const X = 200, Y = 120, R = 6, WALL = 3, FLOOR = 3, WALL_H = 60, DIV_H = 50, DIV_T = 2.4
      const PLATE = 3, HZ = 130, TOP_R = 22, HOLE_R = 4.7  // pivot height above the floor, hole radius
      const outline = roundedRect(X, Y, R)
      const inner = roundedRect(X - 2 * WALL, Y - 2 * WALL, R - WALL)
      let base = Manifold.extrude(outline, WALL_H).subtract(Manifold.extrude(inner, WALL_H).translate(0, 0, FLOOR))

      // End plate: the wall footprint (Y x WALL_H) tapering by a tangent hull to a round top
      // carrying the pivot hole. Drawn in (y, z), extruded along x.
      const tent = CrossSection.hull([CrossSection.square([Y, WALL_H], false).translate(-Y / 2, 0), CrossSection.circle(TOP_R, 48).translate(0, HZ)])
      const plate = (sx: number) => Manifold.extrude(tent, PLATE).rotate(90, 0, 90).translate(sx > 0 ? X / 2 - PLATE : -X / 2, 0, 0)
      base = base.add(plate(1)).add(plate(-1))
      // Pivot holes, clear through each plate.
      const hole = Manifold.cylinder(PLATE + 2, HOLE_R, HOLE_R, 32).rotate(0, 90, 0)
      base = base.subtract(hole.translate(X / 2 - PLATE - 1, 0, HZ)).subtract(hole.translate(-X / 2 - 1, 0, HZ))

      // Dividers: one long wall parallel to the front, three small bays behind it.
      const DIV_Y = -12
      const innerLen = X - 2 * WALL
      base = base.add(Manifold.cube([innerLen + 0.02, DIV_T, DIV_H], false).translate(-innerLen / 2 - 0.01, DIV_Y - DIV_T / 2, FLOOR - 0.01))
      const back = Y / 2 - WALL - (DIV_Y + DIV_T / 2) + 0.02
      for (const cx of [-34, 34])
        base = base.add(Manifold.cube([DIV_T, back, DIV_H], false).translate(cx - DIV_T / 2, DIV_Y + DIV_T / 2 - 0.01, FLOOR - 0.01))

      // Handle: a round bar between the plates, flat underneath for the bed, with a split
      // snap pin on each end. Drawn along x, centred on y = 0 / z = 0, then moved behind the box.
      const GAP = X - 2 * PLATE, HALF = GAP / 2 - 0.5      // 0.5 mm running clearance to each plate
      const BAR_R = 7, CORE_R = 4.3, BARB_R = 5.2
      const CORE_L = 0.5 + PLATE + 0.6, BARB_L = 2        // pin reaches 0.6 mm past the plate, then the barb
      const pin = () => Manifold.union([
        Manifold.cylinder(CORE_L + 0.1, CORE_R, CORE_R, 32).translate(0, 0, -0.1),
        Manifold.cylinder(BARB_L, BARB_R, CORE_R - 0.4, 32).translate(0, 0, CORE_L),
      ]).rotate(0, 90, 0)
      const slot = Manifold.cube([CORE_L + BARB_L, 2 * BARB_R + 2, 1.6], false).translate(1.2, -BARB_R - 1, -0.8) // halves flex up/down
      const end = () => pin().subtract(slot)
      let handle = Manifold.union([
        Manifold.cylinder(2 * HALF, BAR_R, BAR_R, 64).rotate(0, 90, 0).translate(-HALF, 0, 0),
        end().translate(HALF, 0, 0),
        end().mirror([1, 0, 0]).translate(-HALF, 0, 0),
      ])
      handle = handle.intersect(Manifold.cube([X + 40, 4 * BAR_R, 2 * BAR_R + 2], false).translate(-X / 2 - 20, -2 * BAR_R, -(BAR_R - 1.5)))
      handle = handle.translate(0, Y / 2 + 20, BAR_R - 1.5)
      return { base, handle }
    },
    zones: [
      // Front wall, outside face (y = -60). Anton: a bold face holds up when engraved
      // into a 3 mm wall.
      { id: 'line1', label: 'Name', part: 'base', colour: 1, origin: [-14, -60, 30], normal: [0, -1, 0], up: [0, 0, 1],
        width: 140, height: 36, mode: 'engrave', depth: 1, maxLines: 1, default: 'TOOLS', font: 'Anton' },
      { id: 'icon', label: 'Adornment', kind: 'symbol', part: 'base', colour: 1, origin: [72, -60, 30], normal: [0, -1, 0], up: [0, 0, 1],
        width: 36, height: 36, mode: 'engrave', depth: 1, maxLines: 1, default: 'wrench' },
    ],
  },
]

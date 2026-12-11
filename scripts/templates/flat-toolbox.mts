import { Manifold } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'flat-toolbox',
    name: 'Flat Toolbox',
    tags: ['toolbox', 'tools', 'storage', 'workshop', 'tray'],
    notes: 'The Toolbox without the handle: a plain, flat open tray with a long front compartment and three small ones behind it. The name and adornment are separate flat pieces to glue on the front wall.',
    printInstructions: '**Printing**\n- Print the box as placed, no supports.\n- PLA or PETG both work.\n\n**Text and colour**\n- The name and adornment are separate flat pieces, 1 mm thick, laid out in front of the box on the plate: print them in a second colour and glue them to the front wall afterwards.',
    parts: [
      { id: 'base', label: 'Box', colour: 0 },
    ],
    colours: ['#c0392b', '#2c3e50'],
    build: () => {
      const X = 200, Y = 120, R = 6, WALL = 3, FLOOR = 3, WALL_H = 60, DIV_H = 50, DIV_T = 2.4
      const outline = roundedRect(X, Y, R)
      const inner = roundedRect(X - 2 * WALL, Y - 2 * WALL, R - WALL)
      let base = Manifold.extrude(outline, WALL_H).subtract(Manifold.extrude(inner, WALL_H).translate(0, 0, FLOOR))

      // Dividers: one long wall parallel to the front, three small bays behind it.
      const DIV_Y = -12
      const innerLen = X - 2 * WALL
      base = base.add(Manifold.cube([innerLen + 0.02, DIV_T, DIV_H], false).translate(-innerLen / 2 - 0.01, DIV_Y - DIV_T / 2, FLOOR - 0.01))
      const back = Y / 2 - WALL - (DIV_Y + DIV_T / 2) + 0.02
      for (const cx of [-34, 34])
        base = base.add(Manifold.cube([DIV_T, back, DIV_H], false).translate(cx - DIV_T / 2, DIV_Y + DIV_T / 2 - 0.01, FLOOR - 0.01))
      return { base }
    },
    zones: [
      // Front wall, outside face (y = -60). Embossed 1 mm, in colour 1, and detached: built as loose pieces laid flat in front of the box.
      { id: 'line1', label: 'Name', part: 'base', colour: 1, origin: [-14, -60, 30], normal: [0, -1, 0], up: [0, 0, 1],
        width: 140, height: 36, mode: 'emboss', depth: 1, maxLines: 1, default: 'TOOLS', font: 'Anton', detached: true },
      { id: 'icon', label: 'Adornment', kind: 'symbol', part: 'base', colour: 1, origin: [72, -60, 30], normal: [0, -1, 0], up: [0, 0, 1],
        width: 36, height: 36, mode: 'emboss', depth: 1, maxLines: 1, default: 'wrench', detached: true },
    ],
  },
]

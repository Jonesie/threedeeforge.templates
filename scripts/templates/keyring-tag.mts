import { Manifold } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'keyring-tag',
    name: 'Keyring Tag',
    tags: ['keyring', 'tag'],
    notes: 'A keyring tag with a line of raised text and a hole for a split ring.',
    printInstructions: 'Print flat as placed, no supports.\n\n- The raised text is 1 mm proud; a 0.4 mm nozzle is fine.\n- Fit a split ring through the hole.',
    colours: ['#2980b9', '#f4f4f0'],
    // 50 × 22 × 3 rounded, 4 mm hole at the left end. Text embossed on top.
    build: () => {
      const body = Manifold.extrude(roundedRect(50, 22, 6), 3)
      const hole = Manifold.cylinder(10, 2.2, 2.2, 32).translate(-19, 0, -3)
      return Manifold.difference(body, hole)
    },
    zones: [
      { id: 'text', label: 'Text', colour: 1, origin: [3.5, 0, 3], normal: [0, 0, 1], up: [0, 1, 0],
        width: 36, height: 14, mode: 'emboss', depth: 1, maxLines: 1, default: 'PETER' },
    ],
  },
]

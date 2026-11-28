import { Manifold } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'coaster',
    name: 'Coaster',
    tags: ['coaster', 'kitchen', 'gift'],
    notes: 'A round coaster with text curved round the top and bottom, an adornment in the middle and a raised rim.',
    printInstructions: 'Print flat as placed, no supports.\n\n**Colours**\n- The rim is a separate part standing 1.2 mm above the face.\n- Print the merged STL in one colour, or pause at 4 mm and swap filament for a two-tone rim without an AMS.\n\n**Text**\n- The curved text and icon are engraved 0.8 mm.',
    // 90 mm round coaster, 4 thick, with a raised rim in a second colour.
    // Curved text top and bottom, a symbol in the middle.
    parts: [
      { id: 'body', label: 'Coaster', colour: 0 },
      { id: 'rim', label: 'Rim', colour: 1 },
    ],
    colours: ['#2c3e50', '#d4a017'],
    build: () => {
      const body = Manifold.cylinder(4, 45, 45, 160)
      const rim = Manifold.cylinder(1.2, 45, 45, 160).subtract(Manifold.cylinder(2, 42, 42, 160).translate(0, 0, -0.4)).translate(0, 0, 4)
      return { body, rim }
    },
    zones: [
      { id: 'top', label: 'Top arc', colour: 1, origin: [0, 0, 4], normal: [0, 0, 1], up: [0, 1, 0],
        width: 0, height: 7, mode: 'engrave', depth: 0.8, maxLines: 1, default: "PETER'S COFFEE",
        arc: { radius: 31, sweep: 160, side: 'top' } },
      { id: 'bottom', label: 'Bottom arc', colour: 1, origin: [0, 0, 4], normal: [0, 0, 1], up: [0, 1, 0],
        width: 0, height: 7, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'EST. 2026',
        arc: { radius: 31, sweep: 160, side: 'bottom' } },
      { id: 'icon', label: 'Adornment', kind: 'symbol', colour: 1, origin: [0, 0, 4], normal: [0, 0, 1], up: [0, 1, 0],
        width: 36, height: 36, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'mug-hot' },
    ],
  },
]

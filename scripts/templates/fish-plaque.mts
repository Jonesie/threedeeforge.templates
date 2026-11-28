import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'fish-plaque',
    name: 'Fishing Trophy Plaque',
    tags: ['plaque', 'fishing', 'trophy'],
    notes: 'A fishing trophy plaque: a raised fish with a title and a caption below it.',
    printInstructions: 'Print flat as placed, face up, no supports.\n\n**Colours**\n- The fish stands 3.5 mm proud, and the engraved lines below it are flush inlays in their own colours.\n- Load the 3MF for an AMS/MMU; the merged STL prints fine in one colour.',
    colours: ['#7b4a2d', '#d4a017', '#222226'],
    // Oval 120 × 80 × 5 with a raised rim; a big fish across the top half,
    // title and caption below. The fish is a symbol zone, so it can be
    // swapped for anything in the library.
    build: () => {
      const ellipse = (rx: number, ry: number) => CrossSection.circle(1, 96).scale([rx, ry])
      const plate = Manifold.extrude(ellipse(60, 40), 5)
      const rim = Manifold.extrude(ellipse(60, 40).subtract(ellipse(56, 36)), 2).translate(0, 0, 5)
      return Manifold.union(plate, rim)
    },
    zones: [
      { id: 'fish', label: 'Fish', kind: 'symbol', colour: 1, origin: [0, 6, 5], normal: [0, 0, 1], up: [0, 1, 0],
        width: 78, height: 39, mode: 'emboss', depth: 3.5, maxLines: 1, default: 'trout' },
      { id: 'title', label: 'Title', colour: 2, origin: [0, -21, 5], normal: [0, 0, 1], up: [0, 1, 0],
        width: 76, height: 8.5, mode: 'engrave', depth: 1, maxLines: 1, default: 'BIGGEST CATCH' },
      { id: 'caption', label: 'Caption', colour: 2, origin: [0, -30.5, 5], normal: [0, 0, 1], up: [0, 1, 0],
        width: 44, height: 5, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'Lake Taupō · 2026' },
    ],
  },
]

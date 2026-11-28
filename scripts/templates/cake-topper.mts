import { Manifold } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'cake-topper',
    name: 'Cake Topper',
    tags: ['cake', 'party', 'celebration'],
    verified: true,
    notes: 'A cake topper: your words on a strip, with prongs that push into the cake.',
    printInstructions: 'Print flat as placed, no supports.\n\n- Use 100 % infill for stiff prongs.\n- The words and strip are one 2 mm piece.\n- Wash before use if it touches food, or wrap the prongs in cling film.',
    // Printed flat: a banner strip with two prongs; the words are the model,
    // embossed 2 mm (the strip's own thickness) so they merge into one flat
    // piece. Letters overlap the strip along their bottom edge.
    colours: ['#d4a017'],
    build: () => {
      const strip = Manifold.cube([100, 8, 2]).translate(-50, 0, 0)
      const prong = (x: number) => Manifold.cube([3, 47, 2]).translate(x - 1.5, -45, 0) // overlaps the strip by 2 mm
      return Manifold.union([strip, prong(-30), prong(30)])
    },
    zones: [
      { id: 'text', label: 'Words', origin: [0, 13, 0], normal: [0, 0, 1], up: [0, 1, 0],
        width: 96, height: 22, mode: 'emboss', depth: 2, maxLines: 1, default: 'Happy Birthday', font: 'Pacifico',
        backing: { offset: 1.2, height: 1 } },
    ],
  },
]

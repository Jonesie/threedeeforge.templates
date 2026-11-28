import { Manifold } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'keycap',
    name: 'Keycap',
    tags: ['keyboard', 'keycap', 'desk', 'gadget'],
    verified: true,
    notes: 'Cherry MX fit: a 1u cap, 18 mm at the base and 9 mm tall, with a 4.2 x 1.35 mm cross socket.',
    printInstructions: '**Printing**\n- Print upside down: top face on the plate, skirt and stem upward. It needs no supports, and the legend comes out crisp off a smooth plate.\n- Keep the legend engraved (the default): embossed text would have to print into the bed, and printing the cap the other way up would need supports under the legend.\n- Use 0.12 mm layers.\n\n**Fit**\n- If the switch is tight, file the cross rather than reprinting.',
    // 1u keycap: a tapered hollow shell (18 -> 14 over 9 mm) on a central
    // Cherry cross stem that runs up to the underside of the top so the
    // legend sits on solid material. One legend zone, text or adornment.
    colours: ['#222226', '#f4f4f0'],
    build: () => {
      const OUT = 18, TOP = 14, HT = 9, WALL = 1.4
      // Hull two thin slabs into the tapered shell, then hollow it from below.
      const slab = (w: number, r: number, z: number) => Manifold.extrude(roundedRect(w, w, r), 0.01).translate(0, 0, z)
      const shell = Manifold.hull([slab(OUT, 1.5, 0), slab(TOP, 2.5, HT)])
        .subtract(Manifold.hull([slab(OUT - 2 * WALL, 1, 0), slab(TOP - 2 * WALL, 2, HT - WALL)]))
      // Stem: a post from the open bottom right through to the top face, so
      // it fuses with the skin the legend is cut into rather than merely
      // touching it. The switch's cross is cut into it from below.
      const cross = Manifold.union([
        Manifold.cube([4.2, 1.35, 4.2], true),
        Manifold.cube([1.35, 4.2, 4.2], true),
      ]).translate(0, 0, 2.1)
      const stem = Manifold.cylinder(HT, 2.8, 2.8, 48).subtract(cross)
      return Manifold.union(shell, stem)
    },
    zones: [
      { id: 'legend', label: 'Legend', origin: [0, 0, 9], normal: [0, 0, 1], up: [0, 1, 0],
        width: 10, height: 10, mode: 'engrave', depth: 1, maxLines: 1, default: 'A', font: 'Anton', colour: 1 },
      { id: 'icon', label: 'Adornment (instead of the legend)', kind: 'symbol', origin: [0, 0, 9], normal: [0, 0, 1], up: [0, 1, 0],
        width: 10, height: 10, mode: 'engrave', depth: 1, maxLines: 1, default: '', colour: 1 },
    ],
  },
]

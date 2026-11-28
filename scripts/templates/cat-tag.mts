import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'cat-tag',
    name: 'Cat Tag',
    tags: ['pet', 'tag', 'cat'],
    notes: 'A cat tag with a name and a phone number or message, and a hole between the ears for a split ring.',
    printInstructions: 'Print flat as placed, no supports.\n\n- The phone number is engraved into the face on the bed, so use a smooth plate for a clean underside.\n- Fit a split ring through the hole between the ears.',
    // Cat-head pet tag: oval face (wider than tall) with two small ears and
    // a hanging hole between them. Name across the face, phone on the back.
    colours: ['#8e44ad', '#f1c40f'],
    build: () => {
      const T = 2.5
      const RX = 16, RY = 13
      // Ears sit on the ellipse; points listed CCW for both sides.
      const ear = (sx: number) => {
        const pts: [number, number][] = [[sx * 8.5, 11], [sx * 13.5, 7], [sx * 12, 16.5]]
        return CrossSection.ofPolygons([sx > 0 ? pts : pts.reverse()])
      }
      const outline = CrossSection.union([
        CrossSection.circle(1, 96).scale([RX, RY]),
        ear(-1), ear(1),
        CrossSection.circle(4.5, 48).translate(0, 11.5), // bridge between the ears for the hole
      ])
      const hole = Manifold.cylinder(T + 4, 2, 2, 32).translate(0, 12.5, -2)
      return Manifold.extrude(outline, T).subtract(hole)
    },
    zones: [
      { id: 'name', label: 'Name', colour: 1, origin: [0, 0, 2.5], normal: [0, 0, 1], up: [0, 1, 0],
        width: 26, height: 8, mode: 'engrave', depth: 0.6, maxLines: 1, default: 'MITTENS' },
      { id: 'phone', label: 'Phone / message', colour: 1, origin: [0, 0, 0], normal: [0, 0, -1], up: [0, 1, 0],
        width: 24, height: 16, mode: 'engrave', depth: 0.6, maxLines: 3, default: '123 456 789\nIf found\nplease call', font: 'OpenSans' },
    ],
  },
]

import { Manifold } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'luggage-tag',
    name: 'Luggage Tag',
    tags: ['tag', 'travel', 'luggage'],
    notes: 'A luggage tag with a name, phone number and adornment on the front, an address on the back and a slot for a strap.',
    printInstructions: 'Print flat as placed, no supports.\n\n- The address is engraved into the bed face, so use a smooth plate for a clean underside.\n- Thread a strap through the slot at the left end.',
    // 80 × 50 × 3 rounded tag with a strap slot at the left end. Name and
    // phone on the front, address on the back, an adornment by the slot.
    colours: ['#e67e22', '#f4f4f0'],
    build: () => {
      const tag = Manifold.extrude(roundedRect(80, 50, 8), 3)
      const slot = Manifold.extrude(roundedRect(4, 22, 2), 10).translate(-33, 0, -3)
      return tag.subtract(slot)
    },
    zones: [
      { id: 'icon', label: 'Adornment', kind: 'symbol', colour: 1, origin: [-21, 0, 3], normal: [0, 0, 1], up: [0, 1, 0],
        width: 14, height: 14, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'bicycle' },
      { id: 'name', label: 'Name', colour: 1, origin: [9, 9, 3], normal: [0, 0, 1], up: [0, 1, 0],
        width: 56, height: 14, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'Peter Jones' },
      { id: 'phone', label: 'Phone', colour: 1, origin: [9, -9, 3], normal: [0, 0, 1], up: [0, 1, 0],
        width: 56, height: 9, mode: 'engrave', depth: 0.8, maxLines: 1, default: '+64 21 123 4567', font: 'OpenSans' },
      { id: 'address', label: 'Address (back)', colour: 1, origin: [4, 0, 0], normal: [0, 0, -1], up: [0, 1, 0],
        width: 64, height: 40, mode: 'engrave', depth: 0.8, maxLines: 4, default: '12 Example Street\nWellington\nNew Zealand', font: 'OpenSans' },
    ],
  },
]

import { Manifold, CrossSection, type M } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'valentine-heart',
    name: 'Valentine Heart',
    tags: ['love', 'valentine', 'gift'],
    notes: 'A heart with an arrow through it, initials on each side and an adornment.',
    printInstructions: 'Print flat as placed, no supports.\n\n**Colours**\n- The arrow lies on the bed and runs under the heart’s top skin, so load the 3MF for two colours.\n- A single-colour print of the merged STL works too.\n\n**Quality**\n- The filleted edge is stacked layers, so 0.12 mm layers smooth it.',
    // A 45 mm heart, 6 thick, with rounded (filleted) edges all round, shot
    // through by a flat cupid's arrow that lies on the bed and passes under
    // the heart's top skin. Initials on each lobe, a symbol below.
    parts: [
      { id: 'heart', label: 'Heart', colour: 0 },
      { id: 'arrow', label: 'Arrow', colour: 1 },
    ],
    colours: ['#c0392b', '#d4a017', '#f4f4f0'],
    build: () => {
      const T = 6, R = 2 // thickness, edge fillet radius
      // Heart outline: two lobes each hulled to a rounded tip (keeps the dip
      // between the lobes), then the concave dip rounded by a closing offset.
      const lobe = (sx: number) => CrossSection.hull([CrossSection.circle(12, 96).translate(sx * 10.5, 9), CrossSection.circle(2.5, 32).translate(0, -17)])
      const outline = CrossSection.union(lobe(-1), lobe(1)).offset(2, 'Round', 2, 32).offset(-2, 'Round', 2, 32)
      // Fillet by stacking inset slabs that follow a quarter circle.
      const filleted = (prof: CrossSection, n = 8) => {
        const slabs: M[] = []
        for (let i = 0; i < n; i++) {
          const z0 = (R * i) / n, z1 = (R * (i + 1)) / n
          const inset = R - Math.sqrt(R * R - (R - z0) ** 2)
          const sl = prof.offset(-inset, 'Round', 2, 32)
          slabs.push(Manifold.extrude(sl, z1 - z0 + 0.02).translate(0, 0, z0))
          slabs.push(Manifold.extrude(sl, z1 - z0 + 0.02).translate(0, 0, T - z1 - 0.02))
        }
        slabs.push(Manifold.extrude(prof, T - 2 * R + 0.02).translate(0, 0, R - 0.01))
        return Manifold.union(slabs)
      }
      // Arrow, drawn along +X then rotated 35°: shaft, head, two fletches.
      const arrow2d = CrossSection.union([
        CrossSection.square([66, 3.2], true).translate(-5, 0),
        CrossSection.ofPolygons([[[28, -5.5], [41, 0], [28, 5.5]]]),
        CrossSection.ofPolygons([[[-38, 1.4], [-30, 1.4], [-27, 6.5], [-35, 6.5]]]),
        CrossSection.ofPolygons([[[-38, -1.4], [-35, -6.5], [-27, -6.5], [-30, -1.4]]]),
      ]).offset(-0.7, 'Round', 2, 16).offset(1.4, 'Round', 2, 16).offset(-0.7, 'Round', 2, 16).rotate(35)
      const arrow = Manifold.extrude(arrow2d, 4)
      const heart = filleted(outline).subtract(arrow) // arrow tunnels under the top skin
      return { heart, arrow }
    },
    zones: [
      { id: 'left', label: 'Left initials', colour: 2, origin: [-10.5, 9.5, 6], normal: [0, 0, 1], up: [0, 1, 0],
        width: 13, height: 9, mode: 'engrave', depth: 1, maxLines: 1, default: 'PJ' },
      { id: 'right', label: 'Right initials', colour: 2, origin: [10.5, 9.5, 6], normal: [0, 0, 1], up: [0, 1, 0],
        width: 13, height: 9, mode: 'engrave', depth: 1, maxLines: 1, default: 'MJ' },
      { id: 'icon', label: 'Adornment', kind: 'symbol', colour: 2, origin: [0, -4.5, 6], normal: [0, 0, 1], up: [0, 1, 0],
        width: 9, height: 9, mode: 'engrave', depth: 1, maxLines: 1, default: 'infinity' },
    ],
  },
]

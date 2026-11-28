import { Manifold, type M } from '../lib/manifold.mts'
import type { Tpl, Vec3 } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'award-statuette',
    name: 'Award Statuette',
    tags: ['award', 'trophy', 'novelty'],
    notes: 'A two-part statuette: a black plinth and a gold figure, printed upright as placed.',
    printInstructions: '**Printing**\n- Use tree supports: the crossguard, shoulders, hands and chin overhang.\n- The blade is thin, so 0.12 mm layers and a slow outer wall help.\n\n**Colours and assembly**\n- Load the 3MF for the black plinth and gold figure.\n- Or print the two STLs separately and glue the reel to the plinth.',
    // Art-deco award figure: a smooth stylised knight with a featureless
    // head, broad shoulders and a narrow waist, both hands on a crusader's
    // sword held point-down between his feet, standing on a five-hole film
    // reel. Gold figure + reel on a two-tier black plinth with a nameplate.
    // ~140 mm tall.
    parts: [
      { id: 'plinth', label: 'Plinth', colour: 0 },
      { id: 'figure', label: 'Figure', colour: 1 },
    ],
    colours: ['#222226', '#d4a017'],
    build: () => {
      const SEG = 48
      const ell = (rx: number, ry: number, rz: number, x: number, y: number, z: number) =>
        Manifold.sphere(1, SEG).scale([rx, ry, rz]).translate(x, y, z)
      const sph = (r: number, x: number, y: number, z: number) => ell(r, r, r, x, y, z)
      const capsule = (a: Vec3, b: Vec3, ra: number, rb = ra) => Manifold.hull([sph(ra, ...a), sph(rb, ...b)])
      const P = 24            // plinth top
      const Z = P + 5         // reel top = the figure's feet

      const plinth = Manifold.union([
        Manifold.cylinder(6, 23, 23, 96),
        Manifold.cylinder(P - 6, 20.5, 20.5, 96).translate(0, 0, 6),
        Manifold.cube([36, 5, 14], true).translate(0, -21.5, 11), // nameplate, face at y = -24
      ])

      const fig: M[] = []
      // Film reel with five holes.
      let reel = Manifold.cylinder(5, 18, 18, 96).translate(0, 0, P)
      for (let i = 0; i < 5; i++) {
        const a = Math.PI / 2 + (i * 2 * Math.PI) / 5
        reel = reel.subtract(Manifold.cylinder(7, 3.2, 3.2, 32).translate(11 * Math.cos(a), 11 * Math.sin(a), P - 1))
      }
      fig.push(reel)
      // Feet (toes forward), legs together, knees, thighs into the pelvis.
      for (const sx of [-1, 1]) {
        fig.push(ell(3.2, 6, 2.6, sx * 3.6, -2, Z + 2.2))
        fig.push(capsule([sx * 3.4, 0, Z + 3], [sx * 3.4, 0, Z + 34], 4.2, 4.6))
        fig.push(capsule([sx * 3.4, 0, Z + 34], [sx * 4.2, 0, Z + 58], 4.6, 5.5))
      }
      fig.push(ell(9, 6, 5, 0, 0, Z + 58))                                             // pelvis
      fig.push(Manifold.hull([ell(7.5, 5.5, 1, 0, 0, Z + 60), ell(8.5, 6, 1, 0, 0, Z + 70)])) // waist
      fig.push(Manifold.hull([ell(8.5, 6, 1, 0, 0, Z + 70), ell(13, 7.5, 1, 0, 0, Z + 84), ell(12.5, 7, 1, 0, 0, Z + 90)])) // chest
      fig.push(ell(6.5, 2.4, 4.5, -5.5, -5, Z + 84), ell(6.5, 2.4, 4.5, 5.5, -5, Z + 84))      // pectorals (flat, blended)
      fig.push(sph(5, -13.5, 0, Z + 90), sph(5, 13.5, 0, Z + 90))                             // shoulders
      fig.push(capsule([0, 0, Z + 90], [0, 0, Z + 97], 3.5))                                  // neck
      fig.push(ell(6, 6.5, 8.5, 0, 0.5, Z + 105))                                             // head
      // Arms down and forward to the hands, which are stacked on the grip.
      for (const sx of [-1, 1]) {
        fig.push(capsule([sx * 13.5, 0, Z + 90], [sx * 11, -6, Z + 72], 4, 3.5))
        fig.push(capsule([sx * 11, -6, Z + 72], [sx * 3, -9.5, Z + 62 + (sx < 0 ? 3 : -3)], 3.5, 3))
      }
      fig.push(sph(3.8, -1, -10, Z + 65), sph(3.8, 1, -10, Z + 59))
      // Sword: grip between the hands, crossguard, tapered blade down into the reel, pommel.
      fig.push(Manifold.cylinder(13, 1.8, 1.8, 24).translate(0, -10, Z + 55.5))
      fig.push(Manifold.cube([11, 2.5, 2.2], true).translate(0, -10, Z + 55))
      fig.push(Manifold.hull([Manifold.cube([3.8, 1.4, 1], true).translate(0, -10, Z + 54), Manifold.cube([2, 1, 1], true).translate(0, -10, Z - 2)]))
      fig.push(sph(2.4, 0, -10, Z + 69))
      const figure = Manifold.union(fig).subtract(plinth)
      return { plinth, figure }
    },
    zones: [
      { id: 'title', label: 'Award', colour: 1, origin: [0, -24, 14.5], normal: [0, -1, 0], up: [0, 0, 1],
        width: 32, height: 5, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'BEST HAM ACTOR' },
      { id: 'name', label: 'Recipient', colour: 1, origin: [0, -24, 7.5], normal: [0, -1, 0], up: [0, 0, 1],
        width: 32, height: 5, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'Peter Jones', font: 'PlayfairDisplay' },
    ],
  },
]

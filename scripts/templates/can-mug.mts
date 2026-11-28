import { Manifold, CrossSection, type M } from '../lib/manifold.mts'
import type { Zone, Tpl, XY, Vec3 } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'can-mug',
    name: 'Beer Can Mug',
    tags: ['mug', 'beer', 'drink', 'novelty'],
    verified: true,
    notes: 'A beer-can mug that prints upright as placed, with a sleeve for a can or slim bottle.',
    printInstructions: '**Printing**\n- Turn on tree supports. The handle needs them (the build plate is enough for it), and so does the row of raised adornments round the foot: they are embossed 1 mm on a vertical wall, so the underside of each is an overhang and needs support from the wall, not just the build plate. Set supports to "everywhere", or paint them onto the foot band only.\n- The wrap-around text is engraved, so it needs no support. If you switch the adornments to engraved in the editor, only the handle needs supports.\n\n**What fits**\n- A 355 ml can (66 mm) drops into the sleeve with 2 mm clearance all round.\n- Most slim bottles (up to ~74 mm) fit too, but a wide stubby will not.\n\n**Colour**\n- The text is engraved and the foot adornments are raised, both on the outside wall, in two short bands rather than up the whole mug, so a two-colour AMS print only swaps filament across those few layers.\n- To cut the purge waste further, in Orca/Bambu Studio turn on "Flush into objects\' infill" (Print Settings > Others), so the purged filament goes into the mug\'s own infill instead of a waste tower.\n- Or skip the swap altogether and print the merged STL in one colour, which leaves the engraving open with no purge at all.',
    // A sleeve most cans and slim bottles drop into: 82 outside, 74 bore,
    // 115 tall on a 4 mm base (4 mm wall). Text wraps right around the body
    // opposite the handle and an adornment repeats eight times round the
    // foot — both bent onto the cylinder by the zone `wrap`. Both bands sit
    // low and close together in height (roughly z 6-20 and z 55-89) so a
    // two-colour print only needs filament changes across those few
    // layers, not the whole mug — see the colour-change note in `notes`.
    // The handle is a squared C with rounded corners, its edges filleted
    // by stacked inset slabs (as the heart).
    colours: ['#2c3e50', '#d4a017'],
    build: () => {
      const RO = 41, RI = 37, H = 115, BASE = 4
      const cavity = Manifold.cylinder(H, RI, RI, 160).translate(0, 0, BASE)
      const body = Manifold.cylinder(H, RO, RO, 160)

      // Handle drawn in XY (x radial, y up), extruded 14 thick, then stood
      // up into the XZ plane. Concentric rounded rects make the squared C;
      // the left bar is buried in the mug wall so it reads as a C outside.
      const TH = 14, FR = 3
      const outline = roundedRect(52, 72, 16).translate(60, 58)
      const hole = roundedRect(30, 46, 10).translate(60, 58)
      const face = outline.subtract(hole)
      const filleted = (prof: CrossSection, t: number, r: number, n = 6) => {
        const slabs: M[] = []
        for (let i = 0; i < n; i++) {
          const z0 = (r * i) / n, z1 = (r * (i + 1)) / n
          const inset = r - Math.sqrt(r * r - (r - z0) ** 2)
          const sl = prof.offset(-inset, 'Round', 2, 24)
          slabs.push(Manifold.extrude(sl, z1 - z0 + 0.02).translate(0, 0, z0))
          slabs.push(Manifold.extrude(sl, z1 - z0 + 0.02).translate(0, 0, t - z1 - 0.02))
        }
        slabs.push(Manifold.extrude(prof, t - 2 * r + 0.02).translate(0, 0, r - 0.01))
        return Manifold.union(slabs)
      }
      const handle = filleted(face, TH, FR).rotate(90, 0, 0).translate(0, TH / 2, 0)

      return Manifold.union(body, handle).subtract(cavity)
    },
    zones: (() => {
      const RO = 41, C = 2 * Math.PI * RO
      const wrap = { radius: RO }
      const face = { normal: [-1, 0, 0] as Vec3, up: [0, 0, 1] as Vec3 } // opposite the handle
      return [
        { id: 'text', label: 'Wrap-around text', colour: 1, origin: [-RO, 0, 72], ...face,
          width: 170, height: 34, mode: 'engrave', depth: 1, maxLines: 2, default: 'CHEERS', font: 'Anton', wrap },
        { id: 'band', label: 'Adornment (repeats around the foot)', kind: 'symbol', colour: 1, origin: [-RO, 0, 12], ...face,
          width: 14, height: 14, mode: 'emboss', depth: 1, maxLines: 1, default: 'star', wrap,
          repeat: [1, 2, 3, 4, 5, 6, 7].map((i): Vec3 => [(i * C) / 8, 0, 0]) },
      ] as Zone[]
    })(),
  },
]

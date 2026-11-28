import { Manifold, CrossSection, type M } from '../lib/manifold.mts'
import type { Tpl, Vec3 } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'desk-wedge',
    name: 'Desk Name Plate',
    tags: ['name plate', 'desk'],
    notes: 'A desk name wedge in three prints, no glue: a face plate and two triangular ends that lock into one rigid wedge at 40°.',
    printInstructions: '**Printing**\n- Print the face plate flat, text up, no supports. It is the whole reason this is split, so the name and title get a flat, crisp surface.\n- The two triangular ends are laid on their outer faces (slot side up), so the slot is open to the top.\n- The lip over the slot is a 40° overhang, so print with supports there or a slightly slow bridge.\n\n**Assembly**\n- Slide the plate down into the slots from the top edge until it stops on the bottom of the slots. It sits ~1 mm below the ends\' slope, held by a lip over each edge.\n- The two ends and plate lock into one rigid wedge at 40°. It is a snug fit; lift it back out the same way to swap the text.',
    parts: [
      { id: 'ends', label: 'Ends', colour: 0 },
      { id: 'plate', label: 'Face Plate', colour: 1 },
    ],
    colours: ['#222226', '#d4a017'],
    // Assembled it is still a triangular wedge 120 long (X), 30 deep (Y), 25
    // tall, its face leaning back at ~40°, but as two 8 mm triangular ends
    // and a separate plate that slides into a slot in each. Authored in print
    // layout (as headstone-classic is): the plate flat, the ends on their
    // inner faces, so the zones are plain +Z faces on the plate.
    build: () => {
      const dy = 30, dz = 25, len = Math.hypot(dy, dz)
      const END_T = 8, END_X = 52 // ends span |x| in [52, 60]; plate spans between
      const SLOT_D = 2            // how far the plate seats into each end
      const LIP = 1, PLATE_T = 3, CLEAR = 0.3
      const profile = CrossSection.ofPolygons([[[0, 0], [30, 0], [30, 25]]]) // YZ profile
      const end = (x0: number) => Manifold.extrude(profile, END_T).rotate(90, 0, 90).translate(x0, -15, 0)

      // Slope frame: local x = world x, local y runs up the slope, local z
      // is the slope's outward normal, origin at the slope's bottom edge.
      const u: Vec3 = [0, dy / len, dz / len]
      const nrm: Vec3 = [0, -dz / len, dy / len]
      const toWorld = (m: M) => m.transform([1, 0, 0, 0, ...u, 0, ...nrm, 0, 0, -15, 0, 1])
      const box = (x0: number, x1: number, s0: number, s1: number, n0: number, n1: number) =>
        toWorld(Manifold.cube([x1 - x0, s1 - s0, n1 - n0], false).translate(x0, s0, n0))

      // Slot: closed at the bottom, open at the top edge (plate slides down
      // into it), a LIP thick over the plate's edges to hold it in.
      const slotN0 = -(LIP + CLEAR + PLATE_T + CLEAR), slotN1 = -LIP
      const slotL = box(-END_X - SLOT_D, -END_X + 1, 2, len + 5, slotN0, slotN1)
      const slotR = box(END_X - 1, END_X + SLOT_D, 2, len + 5, slotN0, slotN1)
      const endL = end(-END_X - END_T).subtract(slotL)
      const endR = end(END_X).subtract(slotR)

      // Lay each end on its outer face (slot up), side by side behind the plate.
      const lay = (m: M, angle: number, cx: number) => {
        const r = m.rotate(0, angle, 0)
        const bb = r.boundingBox()
        return r.translate(cx - (bb.min[0] + bb.max[0]) / 2, 30, -bb.min[2])
      }
      const ends = Manifold.union(lay(endL, -90, -20), lay(endR, 90, 20))

      // Plate: fits between the ends plus SLOT_D at each side, less clearance.
      const plateW = 2 * (END_X + SLOT_D) - 2 * CLEAR
      const plateL = len - 2 - CLEAR - 3.5
      const plate = Manifold.cube([plateW, plateL, PLATE_T], false).translate(-plateW / 2, -35 - plateL / 2, 0)
      return { ends, plate }
    },
    zones: [
      { id: 'name', label: 'Name', part: 'plate', origin: [0, -30, 3], normal: [0, 0, 1], up: [0, 1, 0],
        width: 100, height: 15, mode: 'emboss', depth: 1.5, maxLines: 1, default: 'Peter Jones' },
      { id: 'title', label: 'Title', part: 'plate', origin: [0, -44.5, 3], normal: [0, 0, 1], up: [0, 1, 0],
        width: 100, height: 7, mode: 'engrave', depth: 0.8, maxLines: 1, default: 'Executive VP of Printing' },
    ],
  },
]

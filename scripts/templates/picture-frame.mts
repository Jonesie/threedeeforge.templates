import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Zone, Tpl, XY, Vec3 } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

/**
 * Where the three border adornments sit on the picture frame's front face,
 * as [x, y] pairs. The first pair of each list is that zone's own origin
 * and the rest become `repeat` placements, so one icon the user picks once
 * appears everywhere in its list.
 *
 * The border is a 15 mm band around a 176 x 126 face: the side bands are
 * centred on x = +/-80.5 and are clear for y between -48 and 48, the top and
 * bottom bands on y = +/-55.5, and the four corners sit at (+/-80.5, +/-55.5).
 * The two text zones take the middle 110 mm of the top and bottom bands,
 * so on those bands only |x| > 55 is free. Icons are 9 mm.
 */
function borderPattern(): { corners: XY[]; sides: XY[]; edges: XY[] } {
  const bx = 80.5, by = 55.5
  const pair = (x: number, ys: number[]): XY[] => ys.map((y): XY => [x, y])
  return {
    // One icon anchoring all four corners.
    corners: [[-bx, by], [bx, by], [bx, -by], [-bx, -by]],
    // A second marching down both side bands, clear of the corners.
    sides: [...pair(-bx, [40, 20, 0, -20, -40]), ...pair(bx, [40, 20, 0, -20, -40])],
    // A third filling the four gaps between the text and the corners.
    edges: [[-68, by], [68, by], [68, -by], [-68, -by]],
  }
}

export const templates: Tpl[] = [
  {
    id: 'picture-frame',
    name: 'Picture Frame',
    tags: ['frame', 'photo', 'home', 'gift'],
    notes: 'A frame for a 6 x 4" (152 x 102 mm) photo, with a stand, a line of text above and below the photo and adornments on the corners, sides and edge.',
    printInstructions: 'Three parts, shown assembled but printed one at a time — the STL zip has a file per part.\n\n**Printing**\n- Frame and stand print as placed with no supports.\n- Flip the back panel so the keyhole recess faces up.\n\n**Assembly**\n- A 6 x 4" (152 x 102 mm) photo drops into the rebate, then the panel holds it in.\n- The stand clips onto the bottom rail, or hang it on a screw through the keyhole.',
    // 6 x 4" photo in a 176 x 126 x 10 frame with a 15 mm border: text top
    // and bottom, three adornments repeating around the border. The back
    // panel fills the rebate and carries a keyhole hanger; the desk stand
    // is a tilted channel on a base that grips the frame's bottom rail.
    parts: [
      { id: 'frame', label: 'Frame', colour: 0 },
      { id: 'back', label: 'Back panel', colour: 1 },
      { id: 'stand', label: 'Desk stand', colour: 1 },
    ],
    colours: ['#2c3e50', '#d4a017'],
    build: () => {
      const T = 10, REBATE = 5.5, BORDER = 15
      const PW = 152, PH = 102              // 6 x 4" photo
      const AW = PW - 6, AH = PH - 6        // aperture: a 3 mm lip holds the photo
      const OW = AW + 2 * BORDER, OH = AH + 2 * BORDER
      const frame = Manifold.extrude(roundedRect(OW, OH, 6), T)
        .subtract(Manifold.extrude(roundedRect(PW + 2, PH + 2, 2), REBATE))        // photo rebate, open at the back
        .subtract(Manifold.extrude(roundedRect(AW, AH, 2), T).translate(0, 0, REBATE))

      // Keyhole hanger: the head passes through the round hole, then the
      // frame drops so the shank rides up the slot and the head is trapped
      // in a recess open to the wall side (z = 0).
      const slot = (r: number, from: number, to: number) => CrossSection.union([
        CrossSection.circle(r, 48).translate(0, from),
        CrossSection.square([2 * r, to - from], true).translate(0, (from + to) / 2),
        CrossSection.circle(r, 48).translate(0, to),
      ])
      const PANEL = 5, HEAD = 3.5
      const back = Manifold.extrude(roundedRect(PW + 1.4, PH + 1.4, 2), PANEL)
        .subtract(Manifold.extrude(CrossSection.union(CrossSection.circle(4.6, 48).translate(0, 30), slot(2.6, 30, 42)), PANEL))
        .subtract(Manifold.extrude(slot(5, 30, 42), HEAD))

      // Desk stand: two jaws leaning back on a base plate, gripping the
      // frame's bottom rail. Walls rise from the plate, so it needs no
      // supports as placed.
      const JAW = 3.5, CHANNEL = T + 0.6, TILT = 12, PLATE = 5
      const jaw = (y: number) => Manifold.cube([64, JAW, 56], true).translate(0, y, 14)
      const jaws = Manifold.union([jaw(-(CHANNEL + JAW) / 2), jaw((CHANNEL + JAW) / 2)])
        .rotate(TILT, 0, 0).translate(0, -4, 0)
        .subtract(Manifold.cube([300, 300, 100], true).translate(0, 0, -50)) // trim below the bed
      const stand = Manifold.union(Manifold.extrude(roundedRect(64, 52, 6), PLATE), jaws).translate(0, -100, 0)

      return { frame, back, stand }
    },
    zones: (() => {
      const FRONT = 10, BX = 80.5, BY = 55.5   // front face; centre-lines of the border bands
      const pattern = borderPattern()
      const icon = (id: string, label: string, def: string, at: XY[]): Zone => ({
        id, label, kind: 'symbol', colour: 1,
        origin: [at[0][0], at[0][1], FRONT], normal: [0, 0, 1], up: [0, 1, 0],
        width: 9, height: 9, mode: 'engrave', depth: 1, maxLines: 1, default: def,
        repeat: at.slice(1).map(([x, y]): Vec3 => [x - at[0][0], y - at[0][1], 0]),
      })
      const line = (id: string, label: string, y: number, def: string): Zone => ({
        id, label, colour: 1, origin: [0, y, FRONT], normal: [0, 0, 1], up: [0, 1, 0],
        width: 110, height: 9, mode: 'engrave', depth: 1, maxLines: 1, default: def,
      })
      void BX
      return [
        line('top', 'Top line', BY, 'THE JONES FAMILY'),
        line('bottom', 'Bottom line', -BY, 'Summer 2026'),
        icon('corners', 'Corner adornment', 'star', pattern.corners),
        icon('sides', 'Side adornment', 'heart', pattern.sides),
        icon('edges', 'Edge adornment', 'leaf', pattern.edges),
      ]
    })(),
  },
]

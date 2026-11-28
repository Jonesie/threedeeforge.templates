import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Zone, Tpl, XY } from '../lib/types.mts'

/**
 * Passive horn speaker (no electronics): a phone stands in a slot over a sound hole, and the
 * sound runs down a straight throat and then a curved, exponentially flaring "trunk" to an open mouth.
 * Two flat prints: a tray (floor and walls, open on top) and a lid carrying the phone dock.
 * Heading +x from the throat, the horn curves left (+y). The lid is laid beside the tray.
 */
const HS = { R: 105, sweep: 130, w0: 16, w1: 64, H: 28, floor: 3, wall: 3, throat: 84, dockH: 36, ledge: 4 }
let hsCache: ReturnType<typeof hornSpeakerBuild> | undefined
const hornSpeakerParts = () => (hsCache ??= hornSpeakerBuild())
function hornSpeakerBuild() {
  const { R, sweep, w0, w1, H, floor, wall, throat, dockH, ledge } = HS
  const Th = (sweep * Math.PI) / 180
  const k = Math.log(w1 / w0) / (R * Th)
  const N = 48
  const left: XY[] = [[-throat, w0 / 2]], right: XY[] = [[-throat, -w0 / 2]]
  for (let i = 0; i <= N; i++) {
    const th = (Th * i) / N, w = w0 * Math.exp(k * R * th)
    const c: XY = [R * Math.sin(th), R * (1 - Math.cos(th))], n: XY = [-Math.sin(th), Math.cos(th)]
    left.push([c[0] + (n[0] * w) / 2, c[1] + (n[1] * w) / 2])
    right.push([c[0] - (n[0] * w) / 2, c[1] - (n[1] * w) / 2])
  }
  // Right edge forward, then left edge back: counter-clockwise.
  const inner = CrossSection.ofPolygons([[...right, ...left.reverse()]])
  const outer = inner.offset(wall, 'Round', 2, 24)
  // Plane across the mouth: everything beyond the end of the horn is cut away, leaving it open.
  const cx = R * Math.sin(Th), cy = R * (1 - Math.cos(Th))
  const cut = Manifold.cube([300, 300, 200]).translate(0, -150, -50).rotate(0, 0, sweep).translate(cx, cy, 0)
  const tray = Manifold.extrude(outer, floor + H)
    .subtract(Manifold.extrude(inner, H + 1).translate(0, 0, floor))
    .subtract(cut)
  // Lid: roof plate plus the dock block over the throat. The phone rests on a ledge in the slot,
  // and a sound hole through the ledge and roof opens into the throat below.
  const plate = Manifold.extrude(outer, 3).subtract(cut)
  const top = 3 + dockH
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate(x0, y0, z0)
  const lidAssembled = Manifold.union(plate, box(-85, -1, -11, 11, 0, top))
    .subtract(box(-81, -5, -6, 6, 3 + ledge, top + 1))
    .subtract(box(-72, -12, -4, 4, -1, 3 + ledge + 1))
  const tb = tray.boundingBox(), lb = lidAssembled.boundingBox()
  const lidDx = tb.max[0] - lb.min[0] + 15
  const lid = lidAssembled.translate(lidDx, 0, 0)
  return { horn: tray, lid, wallY: -(w0 / 2 + wall), wallH: floor + H }
}

export const templates: Tpl[] = [
  {
    id: 'horn-speaker',
    name: 'Horn Speaker (No Electricity)',
    tags: ['desk', 'phone', 'speaker', 'acoustic', 'gift'],
    published: false,
    notes: 'A passive phone speaker with no electronics, like the wooden elephant-trunk ones: the phone stands in a slot on top, its speaker over a sound hole, and the sound runs down a curved horn that flares to an open mouth, which makes it louder and more directional. A name is engraved on the side of the throat.',
    printInstructions: 'Two flat prints, no supports. The tray needs a bed of about 230 × 220 mm; a longer or shorter horn changes the sound, so print it as it comes.\n\n**Printing**\n- The tray prints open side up, with its floor on the bed. Use 3 or more perimeters so the walls are stiff and airtight; a rattling wall dulls the sound.\n- The lid prints flat with the phone dock standing up from it. The slot is open at the top, and the small sound hole bridges without supports.\n\n**Assembly**\n- Glue the lid onto the tray all the way round with a bead of glue or silicone so the horn is airtight. Leave the wide mouth at the far end open.\n- Stand your phone in the slot with its speaker (usually the bottom edge, on the right) over the sound hole. Turn the music up and stand the mouth towards the room. Phones with the speaker on the back or side work less well.',
    colours: ['#b5835a', '#2c1a0e'],
    parts: [
      { id: 'horn', label: 'Horn tray', colour: 0 },
      { id: 'lid', label: 'Lid with phone dock', colour: 0 },
    ],
    build: () => {
      const { horn, lid } = hornSpeakerParts()
      return { horn, lid }
    },
    zones: (() => {
      const P = hornSpeakerParts()
      return [
        { id: 'name', label: 'Name on the throat', part: 'horn', colour: 1, origin: [-42, P.wallY, 17], normal: [0, -1, 0], up: [0, 0, 1],
          width: 70, height: 14, mode: 'engrave', depth: 1, maxLines: 1, default: 'Mammoth' },
      ] as Zone[]
    })(),
  },
]

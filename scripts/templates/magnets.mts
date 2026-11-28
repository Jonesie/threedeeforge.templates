import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Zone, Tpl } from '../lib/types.mts'
import { roundedRect, roundCorners, softenAll, poly } from '../lib/geom.mts'

  // ---- Fridge magnets: 3 mm plates with Ø6.2 × 2 mm recesses on the back
  // for 6 mm disc magnets (one on small shapes, two on wide ones). Each has
  // two text zones and an adornment. The recesses are blind pockets opening
  // downwards, so printed face-up they are bridged over at 2 mm; supports
  // would fill them, hence the note.
export const templates: Tpl[] = (() => {
    const T = 3
    const zTop = T
    const magnet = (profile: CrossSection, pockets: [number, number][] = [[0, 0]], thick = T) =>
      Manifold.extrude(profile, thick).subtract(Manifold.union(
        pockets.map(([x, y]) => Manifold.cylinder(2.01, 3.1, 3.1, 48).translate(x, y, -0.01))))
    const tz = (id: string, label: string, x: number, y: number, w: number, h: number, text: string, lines = 1, extra: Partial<Zone> = {}): Zone => ({
      id, label, colour: 1, origin: [x, y, zTop], normal: [0, 0, 1], up: [0, 1, 0],
      width: w, height: h, mode: 'emboss', depth: 1, maxLines: lines, default: text, ...extra,
    })
    const icon = (x: number, y: number, size: number, symbol: string, extra: Partial<Zone> = {}): Zone => ({
      id: 'icon', label: 'Adornment', kind: 'symbol', colour: 1, origin: [x, y, zTop], normal: [0, 0, 1], up: [0, 1, 0],
      width: size, height: size, mode: 'emboss', depth: 1, maxLines: 1, default: symbol, ...extra,
    })
    const rect = (w: number, h: number, x = 0, y = 0) => CrossSection.square([w, h], true).translate(x, y)
    const circ = (r: number, x = 0, y = 0) => CrossSection.circle(r, 64).translate(x, y)
    const tags = ['magnet', 'fridge']

    const list: Tpl[] = [
      {
        id: 'magnet-square', name: 'Square Magnet', tags: [...tags, 'shape'], colours: ['#2980b9', '#f4f4f0'],
        build: () => magnet(roundedRect(60, 60, 8), [[-15, 0], [15, 0]]),
        zones: [icon(0, 14, 18, 'sun'), tz('line1', 'Line 1', 0, -4, 50, 12, 'HELLO'), tz('line2', 'Line 2', 0, -17, 50, 8, 'from the fridge')],
      },
      {
        id: 'magnet-round', name: 'Round Magnet', tags: [...tags, 'shape'], colours: ['#c0392b', '#f4f4f0'],
        build: () => magnet(circ(31)),
        zones: [icon(0, 13, 16, 'heart'), tz('line1', 'Line 1', 0, -2, 46, 12, 'MUM'), tz('line2', 'Line 2', 0, -15, 40, 7, 'best in the world')],
      },
      {
        id: 'magnet-oval', name: 'Oval Magnet', tags: [...tags, 'shape'], colours: ['#27ae60', '#f4f4f0'],
        build: () => magnet(CrossSection.circle(1, 96).scale([37, 26]), [[-16, 0], [16, 0]]),
        zones: [icon(-22, 0, 14, 'leaf'), tz('line1', 'Line 1', 8, 5, 42, 12, 'GARDEN'), tz('line2', 'Line 2', 8, -7, 42, 7, 'water the tomatoes')],
      },
      {
        id: 'magnet-triangle', name: 'Triangle Magnet', tags: [...tags, 'shape'], colours: ['#f1c40f', '#222226'],
        build: () => magnet(roundCorners(poly([[-36, -20], [36, -20], [0, 42]]), 6), [[0, 2]]),
        zones: [icon(0, 18, 12, 'star'), tz('line1', 'Line 1', 0, 0, 40, 11, 'WOW'), tz('line2', 'Line 2', 0, -12, 54, 7, 'you did it')],
      },
      {
        id: 'magnet-car', name: 'Car Magnet', tags: [...tags, 'vehicle', 'car'], colours: ['#c0392b', '#f4f4f0'],
        // Side view facing right: body, cabin, wheels; the two windows are cut through.
        build: () => {
          const body = roundCorners(poly([[-40, 6], [40, 6], [40, 20], [20, 20], [12, 34], [-16, 34], [-26, 20], [-40, 20]]), 3)
          const windows = CrossSection.union(
            roundCorners(poly([[-14, 21], [-2, 21], [-2, 31], [-16, 31]]), 1.5),
            roundCorners(poly([[2, 21], [17, 21], [10, 31], [2, 31]]), 1.5),
          )
          const wheels = CrossSection.union(circ(7.5, -24, 7), circ(7.5, 24, 7))
          // Magnet pockets sit in the wheel hubs, clear of both text lines.
          return magnet(body.subtract(windows).add(wheels), [[-24, 7], [24, 7]])
        },
        // Business name across the body, phone number below it between the
        // wheels, an adornment on the bonnet.
        zones: [tz('line1', 'Business', 0, 15.5, 40, 7, 'Jims Autos'), tz('line2', 'Phone', 0, 9.5, 32, 5, '987 6543'), icon(32, 13, 9, 'wrench')],
      },
      {
        id: 'magnet-bus', name: 'School Bus Magnet', tags: [...tags, 'vehicle', 'bus'], colours: ['#f1c40f', '#222226'],
        build: () => {
          const body = roundedRect(90, 34, 5).translate(0, 17)
          const windows: CrossSection[] = []
          for (let i = 0; i < 4; i++) windows.push(roundedRect(11, 9, 1.5).translate(-32 + i * 14, 25))
          const front = roundedRect(11, 9, 1.5).translate(38, 25)
          const wheels = CrossSection.union(circ(6.5, -30, 4), circ(6.5, 30, 4))
          // 4 mm plate: the side text overlaps the magnet pockets, so the
          // roof over them must stay well thicker than the 0.8 mm engraving
          // (at 3 mm the inlay was left on a 0.2 mm skin and fell off).
          return magnet(body.subtract(CrossSection.union([...windows, front])).add(wheels), [[-25, 15], [25, 15]], 4)
        },
        zones: [tz('line1', 'Side', 0, 13, 72, 7, 'SCHOOL BUS', 1, { origin: [0, 13, 4] }), tz('line2', 'Lower', 0, 6, 40, 4.5, 'route 66', 1, { origin: [0, 6, 4] }), icon(24, 25, 9, 'sun', { origin: [24, 25, 4] })],
      },
      {
        id: 'magnet-truck', name: 'Truck Magnet', tags: [...tags, 'vehicle', 'truck'], colours: ['#2c3e50', '#f4f4f0'],
        build: () => {
          const trailer = roundedRect(64, 30, 3).translate(-14, 21)
          const cab = roundCorners(poly([[20, 6], [44, 6], [44, 20], [40, 30], [20, 30]]), 3) // same bottom line as the trailer
          const window = roundCorners(poly([[30, 16], [42, 16], [39.5, 26], [30, 26]]), 1.5)
          const wheels = CrossSection.union([circ(6, -34, 4), circ(6, -18, 4), circ(6, 34, 4)])
          const coupling = rect(10, 8, 19, 10) // bridges the 2 mm gap between trailer and cab
          return magnet(trailer.add(cab.subtract(window)).add(wheels).add(coupling), [[-30, 21], [2, 21], [32, 10]], 4) // 4 mm: text/icon overlap the pockets, see the bus
        },
        zones: [tz('line1', 'Trailer', -14, 24, 56, 13, 'HAULAGE', 1, { origin: [-14, 24, 4] }), tz('line2', 'Trailer small', -14, 12, 56, 6, 'we deliver', 1, { origin: [-14, 12, 4] }), icon(28, 12, 8, 'anchor', { origin: [28, 12, 4] })],
      },
      {
        id: 'magnet-house', name: 'House Magnet', tags: [...tags, 'home'], colours: ['#e67e22', '#f4f4f0'],
        build: () => {
          const walls = rect(56, 36, 0, 18)
          const roof = roundCorners(poly([[-34, 34], [34, 34], [0, 60]]), 3)
          const windows = CrossSection.union(roundedRect(11, 10, 1.5).translate(-16, 25), roundedRect(11, 10, 1.5).translate(16, 25))
          return magnet(walls.add(roof).subtract(windows), [[-16, 10], [16, 10]], 4) // 4 mm: the wall text overlaps the pockets, see the bus
        },
        zones: [tz('line1', 'Roof', 0, 42, 30, 8, 'THE JONESES', 1, { origin: [0, 42, 4] }), tz('line2', 'Wall', 0, 8, 48, 9, 'est. 1999', 1, { origin: [0, 8, 4] }), icon(0, 25, 9, 'house', { origin: [0, 25, 4] })],
      },
      {
        id: 'magnet-star', name: 'Star Magnet', tags: [...tags, 'shape'], colours: ['#d4a017', '#222226'],
        build: () => {
          const pts: [number, number][] = []
          for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 15 : 34; pts.push([r * Math.cos(a), r * Math.sin(a)]) }
          return magnet(roundCorners(poly(pts), 3))
        },
        zones: [icon(0, 12, 10, 'crown'), tz('line1', 'Line 1', 0, 0, 26, 9, 'STAR'), tz('line2', 'Line 2', 0, -9, 22, 5, 'of the week')],
      },
      {
        id: 'magnet-cloud', name: 'Cloud Magnet', tags: [...tags, 'shape'], colours: ['#f4f4f0', '#2980b9'],
        build: () => magnet(softenAll(CrossSection.union([circ(14, -20, -2), circ(18, -4, 6), circ(15, 14, 2), circ(12, 22, -6), rect(50, 16, 0, -8)]), 2), [[-16, -4], [14, -4]]),
        zones: [icon(-20, 0, 10, 'moon'), tz('line1', 'Line 1', 6, 3, 36, 10, 'DREAM'), tz('line2', 'Line 2', 4, -7, 40, 6, 'big')],
      },
    ]
    const printInstructions = 'Print face up with supports OFF.\n\n- The magnet pockets on the back are bridged over, and supports would fill them.\n- Glue a Ø6 × 2 mm disc magnet into each pocket afterwards.\n- For a smoother top, set Ironing to "Top surface" in your slicer.'
    const descriptions: Record<string, string> = {
      'magnet-bus': 'A fridge magnet shaped like a school bus, with a line of text on the side, a smaller line below and an adornment.',
      'magnet-car': 'A fridge magnet shaped like a car, with a business name, a phone number and an adornment.',
      'magnet-house': 'A fridge magnet shaped like a house, with text on the roof and on the wall and an adornment.',
      'magnet-truck': 'A fridge magnet shaped like a truck, with text on the trailer, a smaller line and an adornment.',
      'magnet-cloud': 'A cloud fridge magnet with an adornment and two lines of text.',
      'magnet-oval': 'A oval fridge magnet with an adornment and two lines of text.',
      'magnet-round': 'A round fridge magnet with an adornment and two lines of text.',
      'magnet-square': 'A square fridge magnet with an adornment and two lines of text.',
      'magnet-star': 'A star fridge magnet with an adornment and two lines of text.',
      'magnet-triangle': 'A triangle fridge magnet with an adornment and two lines of text.',
    }
    return list.map((t) => ({ ...t, notes: descriptions[t.id], printInstructions }))
})()

import { Manifold, CrossSection, type M } from '../lib/manifold.mts'
import type { Tpl, Vec3 } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'liberty-torch',
    name: 'Liberty Torch',
    tags: ['torch', 'lamp', 'light', 'wall', 'novelty'],
    colours: ['#b5651d', '#f2c230'],
    parts: [
      { id: 'handle', label: 'Handle', colour: 0 },
      { id: 'flame', label: 'Flame', colour: 1 },
      { id: 'flame-spiral', label: 'Flame (spiral, alternative)', colour: 1 },
      { id: 'mount', label: 'Wall mount', colour: 0 },
    ],
    notes: 'A torch in the style of the Statue of Liberty\'s: a hollow handle in a Greek style (fluted shaft, Greek-key band, bead rings and a dentil course) with your text round the balcony rim, a flame that lights up (choose a flickering flame or a twisted spiral one, both screw on the same way), and a wall plate with a hoop to hang it from. The parts are printed separately and shown side by side as printed.',
    printInstructions: '**Printing**\n- **Handle:** print upright as placed with supports on. The rim text (1.2 mm), the dentil course (1.4 mm) and the Greek-key band (0.8 mm) are all raised from a vertical wall, so the underside of each is an overhang: use normal or tree supports set to "everywhere", or paint them under the balcony rim and the key band. The bead rings are round and the flutes are cut in, so they need none. The bead rings, key band and dentils are fine detail: a 0.4 mm nozzle and 0.12 to 0.16 mm layers show them best. It is hollow right through, with a floor 3 mm thick at the bottom.\n- **Rim text:** the text round the balcony is raised and meant for a second colour, but a colour change here prints a ring of gold around the whole balcony and can waste a lot of filament on purges and tower. Cheaper options: print the text in the **same colour as the handle** and let the relief show on its own, or print it in the handle colour and **hand paint** the raised letters afterwards (they stand 1.2 mm proud, so a small brush or a paint pen works well).\n- **Flame (choose one):** there are two flames to pick from, a flickering one with curling licks and a twisted spiral one. Both screw onto the same collar, so print whichever you like, or both and swap them. Both print upright as placed (point up), no supports. It is hollow, with a round skirt at the base that has an internal thread. Use a translucent or light filament and few walls if you want the light to glow through. Print the thread at 0.2 mm layers or finer.\n- **Wall mount:** print lying on its back as placed, in a **harder, tougher filament: PETG at the least, or better ASA/ABS, nylon or carbon-fibre PETG/nylon**. Not PLA, which is brittle and slowly sags under a constant load (the mount is a different material to the handle and flame, so print it as its own job). Use tree supports under the hoop, 4+ walls and 40%+ infill. The hoop carries the whole torch on a lever, so keep the plate and gussets solid.\n\n**Light**\n- Made for a **large (maxi) LED tea light**, about 58 mm across and up to 25 mm tall. With the flame off, drop it through the 61 mm opening in the deck: it settles on the sloping inside of the balcony, centred, with its top below the deck. Use an LED one; nothing here is vented, so don\'t use a wax candle.\n- A USB LED strip or puck light also works in the same space.\n\n**Cable**\n- The cable leaves through a slot 1/3 of the way up the handle, 16 x 8 mm, big enough for a USB-A plug with its moulded boot. Feed the plug out of the slot from the inside, pull the lead through, then fit the light.\n- Turn the handle in the hoop so the slot faces the wall; the lead then runs down the wall to the socket.\n\n**Assembly**\n- Screw the flame onto the threaded collar on the deck: turn it clockwise (right-hand thread, pitch 5 mm, about three turns) until the skirt sits on the deck. To change the tea light, unscrew the flame.\n- Screw the plate to the wall with four screws (up to 4 mm shank, countersunk).\n- Drop the handle bottom-first through the hoop until its knob rests in the hoop\'s cone seat.',
    // Handle: a revolved profile, hollowed 2.4 mm in from the outside. From the
    // bottom: a 32 mm stub (it goes through the mount's hoop), a knob that is
    // the stop on the hoop, a grip that widens to the balcony, a 45 degree flare
    // out to the rim (a true cylinder, so the text can wrap on it), and a deck
    // with a collar the flame fits over. The USB slot is cut through the +Y wall.
    // Mount: the plate stands in the XZ plane (wall at y = 0), and the hoop
    // leans 40 degrees from vertical, away from the wall, so the torch leans out.
    build: () => {
      const WALL = 2.4
      const RO = 46              // rim radius
      const FLARE_TOP = 130 + (RO - 20)   // the 45 degree flare from the grip (r 20) out to the rim
      const H_DECK = FLARE_TOP + 24       // top of the balcony deck
      // Flame thread (external on the deck's collar): pitch 5, 2 mm deep, a
      // trapezoid whose flanks stay clear of vertical so it prints unsupported.
      const THR_RM = 37, THR_RN = 35, THR_P = 5, THR_H = 12, COLLAR_H = 14
      const OPEN_R = 30.5        // opening through the collar and deck: a 58 mm tea light drops through
      const outer: [number, number][] = [
        [0, 0], [16, 0], [16, 30], [24, 38], [24, 41], [17, 49], [20, 130],
        [RO, FLARE_TOP], [RO, H_DECK], [0, H_DECK],
      ]
      const profile = CrossSection.ofPolygons([outer])
      // Offset a mirrored copy so the cavity reaches the axis (a one-sided offset leaves a rod down the middle); the floor is 3 mm.
      const cavity = profile.add(profile.mirror([1, 0])).offset(-WALL, 'Round', 2, 32)
        .intersect(CrossSection.square([100, 400], false).translate(0, 3))
      const revolve = (cs: CrossSection) => Manifold.revolve(cs, 96)
      let handle = revolve(profile).subtract(revolve(cavity))
      // The flame screws onto a threaded collar on the deck. Radius against angle
      // for one turn of a thread (the ridge centred at half a pitch); extruding it
      // with a twist of 360 degrees per pitch makes the helix.
      const threadSection = (rn: number, rm: number, base: number, top: number) => {
        const pts: [number, number][] = []
        for (let i = 0; i < 180; i++) {
          const th = (2 * Math.PI * i) / 180
          const u = Math.abs(((i / 180) * THR_P) - THR_P / 2)
          const r = u <= top / 2 ? rm : u <= base / 2 ? rm - ((u - top / 2) / ((base - top) / 2)) * (rm - rn) : rn
          pts.push([r * Math.cos(th), r * Math.sin(th)])
        }
        return CrossSection.ofPolygons([pts])
      }
      const threadSolid = (rn: number, rm: number, base: number, top: number, h: number) =>
        Manifold.extrude(threadSection(rn, rm, base, top), h, Math.ceil((360 * h) / THR_P / 10), (360 * h) / THR_P)
      const male = threadSolid(THR_RN, THR_RM, 3.6, 1.2, THR_H)
        .intersect(Manifold.revolve(CrossSection.ofPolygons([[[0, 0], [THR_RM + 1, 0], [THR_RM + 1, THR_H - 2.2], [THR_RN, THR_H], [0, THR_H]]]), 96))
      const collar = Manifold.union(Manifold.cylinder(COLLAR_H, THR_RN, THR_RN, 96), male.translate(0, 0, 1.5))
      handle = handle.add(collar.translate(0, 0, H_DECK - 0.01))
      handle = handle.subtract(Manifold.cylinder(COLLAR_H + WALL * 2 + 2, OPEN_R, OPEN_R, 96).translate(0, 0, H_DECK - WALL * 2))
      // USB-A slot: 16 wide (round the handle) x 8 tall, a third of the way up.
      const slotZ = H_DECK / 3
      const slot = Manifold.extrude(roundedRect(16, 8, 4), 30).rotate(-90, 0, 0).translate(0, 0, slotZ)

      // Greek ornament. The grip is a slightly tapered column (r 17 at z 49 to 20
      // at z 130): bead rings, a fluted shaft, and a Greek-key (meander) band
      // between rails. Under the rim, a dentil course. All sits within the wall
      // (2.4 mm) and clear of the cable slot (z 53 to 61) and the rim text.
      const gripR = (z: number) => 17 + (3 * (z - 49)) / 81
      const at = (m: M, deg: number) => m.rotate(0, 0, deg)
      const beads = (z: number, n = 36, rad = 1.5) => Manifold.union(
        Array.from({ length: n }, (_, i) => at(Manifold.sphere(rad, 16).translate(gripR(z) + 0.2, 0, z), (360 * i) / n)))
      // Flutes: 12 round-bottomed grooves 1.1 mm deep, flat-ended, widening up the taper.
      const F0 = 69, F1 = 101, NF = 12
      const flute0 = gripR(F0)
      const flutes = Manifold.extrude(
        CrossSection.compose(Array.from({ length: NF }, (_, i) => {
          const a = (2 * Math.PI * i) / NF
          return CrossSection.circle(2, 24).translate((flute0 + 0.9) * Math.cos(a), (flute0 + 0.9) * Math.sin(a))
        })), F1 - F0, 1, 0, [gripR(F1) / flute0, gripR(F1) / flute0]).translate(0, 0, F0)
      // Meander: rails at lattice v = 0 and 8, and in each of 10 units a spiral hook
      // (0,0) (0,6) (6,6) (6,2) (2,2) (2,4) (4,4), bars one lattice unit wide with
      // one-unit gaps. 1 lattice unit = a, about 1.5 mm; the band is 9a tall.
      const NK = 10, KZ = 108
      const KR = gripR(KZ + 7)
      const a = (2 * Math.PI * KR) / NK / 8
      const KIN = KR - 1.2, KOUT = KR + 0.8
      const degPer = 360 / NK / 8
      const vbar = (x: number, v0: number, v1: number) =>
        at(Manifold.cube([KOUT - KIN, a, (v1 - v0 + 1) * a], false).translate(KIN, -a / 2, KZ + (v0 - 0.5) * a), x * degPer)
      const hbar = (v: number, x0: number, x1: number) => at(
        Manifold.revolve(CrossSection.square([KOUT - KIN, a], false).translate(KIN, KZ + (v - 0.5) * a), 24, (x1 - x0 + 1) * degPer),
        (x0 - 0.5) * degPer)
      const rail = (v: number) => Manifold.revolve(CrossSection.square([KOUT - KIN, a], false).translate(KIN, KZ + (v - 0.5) * a), 120)
      const key: M[] = [rail(0), rail(8)]
      for (let u = 0; u < NK; u++) {
        const o = u * 8
        key.push(vbar(o, 0, 6), hbar(6, o, o + 6), vbar(o + 6, 2, 6), hbar(2, o + 2, o + 6), vbar(o + 2, 2, 4), hbar(4, o + 2, o + 4))
      }
      // Dentils: 40 blocks 3 mm wide, 1.4 mm proud, in the last 3 mm below the deck.
      const dentils = Manifold.union(Array.from({ length: 40 }, (_, i) =>
        at(Manifold.cube([2.4, 3, 3], false).translate(RO - 1, -1.5, H_DECK - 3), (360 * i) / 40)))
      handle = handle.subtract(flutes)
        .add(beads(65)).add(beads(104)).add(beads(125))
        .add(Manifold.union(key)).add(dentils)
      handle = handle.subtract(slot)

      // Flame: a round skirt with an internal thread that screws onto the
      // handle's collar, a 45 degree shoulder, then a fat teardrop core whose tip
      // sways in an S, ringed by seven broad leaf-shaped licks that curl outward
      // and spiral a little as they rise. Every part is a chain of hulled discs
      // (a smooth frustum between each pair of slices; the licks' discs are
      // ellipses, wide round the core and thin radially), so nothing leans more
      // than about 35 degrees and it prints upright with no supports. The core is
      // hollow (a copy 2.4 mm smaller all round) so the light shows through; the
      // licks are solid and rooted in the skirt's shoulder.
      const SK_R = 42.5, SK_H = 13, BODY_Z = 18
      type Slice = { x: number; y: number; z: number; r: number; w?: number; ang?: number }
      // A disc, or (with w and ang) an ellipse w wide round the axis and r deep radially.
      const disc = (p: Slice) => {
        const r = Math.max(p.r, 0.4)
        const d = Manifold.cylinder(0.05, 1, 1, 48).scale([Math.max(p.w ?? p.r, 0.4), r, 1])
        return d.rotate(0, 0, ((p.ang ?? 0) * 180) / Math.PI - 90).translate(p.x, p.y, p.z)
      }
      const sweep = (pts: Slice[]) => Manifold.union(pts.slice(1).map((p, i) => Manifold.hull([disc(pts[i]), disc(p)])))
      const FLAME_H = 118, R0 = 34, NS = 40
      const bodyAt = (t: number): Slice => ({
        x: 16 * t * t + 6 * Math.sin(2 * Math.PI * t) * t, y: 0, z: BODY_Z + t * FLAME_H,
        r: Math.max(0.6, R0 * Math.pow(1 - t, 1.25) * (1 + 0.22 * Math.sin(Math.PI * t))),
      })
      const bodyPts = Array.from({ length: NS + 1 }, (_, i) => bodyAt(i / NS))
      const WALL_F = 2.4
      const cavPts = bodyPts.filter((q) => q.r - WALL_F > 1.2).map((q) => ({ ...q, r: q.r - WALL_F }))
      const NL = 7
      const licks = [95, 66, 86, 60, 78, 70, 90].map((h, k) => {
        const deg = (360 * k) / NL + 8
        const pts: Slice[] = []
        for (let j = 0; j <= 18; j++) {
          const u = j / 18
          // Out from the core and curling (the radius grows, then the tip leans in a touch),
          // with a sideways flicker; widest low down, then narrowing to a curved tip.
          const rho = 24 + 18 * Math.pow(u, 1.5) - 5 * Math.pow(u, 4)
          const ang = ((deg + 34 * u + 11 * Math.sin(2 * Math.PI * u)) * Math.PI) / 180
          pts.push({ x: rho * Math.cos(ang), y: rho * Math.sin(ang), z: BODY_Z - 4 + u * (h + 4), ang,
            w: Math.max(0.5, 18 * Math.pow(1 - u, 0.7) * (0.8 + 0.2 * Math.sin(Math.PI * u))),
            r: Math.max(0.5, 9 * Math.pow(1 - u, 0.9) * (1 + 0.2 * Math.sin(Math.PI * u))) })
        }
        return sweep(pts)
      })
      const skirt = Manifold.revolve(CrossSection.ofPolygons([[[0, 0], [SK_R, 0], [SK_R, SK_H], [SK_R - 12.5, SK_H + 12.5], [0, SK_H + 12.5]]]), 96)
      const CLR = 0.35
      const femaleH = THR_H + 1.5
      const female = threadSolid(THR_RN + CLR, THR_RM + CLR, 3.6 + 0.7, 1.2 + 0.7, femaleH).translate(0, 0, -0.01)
      const roof = Manifold.revolve(CrossSection.ofPolygons([[[0, femaleH - 1], [THR_RN + 0.5, femaleH - 1], [THR_RN + 0.5, femaleH], [24, femaleH + THR_RN + 0.5 - 24], [0, femaleH + THR_RN + 0.5 - 24]]]), 96)
      const flame = Manifold.union([skirt, sweep(bodyPts), ...licks]).subtract(sweep(cavPts)).subtract(female).subtract(roof)

      // The alternative flame: a 5-spiked cone twisting 300 degrees as it narrows
      // to a point, hollowed by a smaller copy of itself. Same skirt and thread,
      // so it screws onto the handle just like the other.
      const SP_H = 120, SP_R = 33, SP_TWIST = 300, SP_TOP = 0.04
      const spikes = (r: number, n = 200) => {
        const pts: [number, number][] = []
        for (let i = 0; i < n; i++) {
          // 5 spikes: a triangle wave with sharp tips and rounded valleys.
          const a = (2 * Math.PI * i) / n, rr = r * (0.76 + 0.34 * Math.pow(1 - Math.abs(Math.sin((5 * a) / 2)), 1.4))
          pts.push([rr * Math.cos(a), rr * Math.sin(a)])
        }
        return CrossSection.ofPolygons([pts])
      }
      const SP_CAV_F = 0.88, SP_CAV_TOP = 0.097
      const spiralBody = Manifold.extrude(spikes(SP_R), SP_H, 120, SP_TWIST, [SP_TOP, SP_TOP]).translate(0, 0, BODY_Z)
      const spiralInner = Manifold.extrude(spikes(SP_R * 0.9), SP_H * SP_CAV_F, 80, SP_TWIST * SP_CAV_F, [SP_CAV_TOP, SP_CAV_TOP]).translate(0, 0, BODY_Z)
      const flameSpiral = Manifold.union(skirt, spiralBody).subtract(spiralInner).subtract(female).subtract(roof)

      // Mount.
      const T = 5, PW = 90, PH = 110
      const top: Vec3 = [0, 48, 65]               // centre of the hoop's top face
      const RING_R = 31, RING_L = 28, BORE = 16.35, SEAT_R = 24.35, SEAT_D = 8
      // Local +Z of `m` becomes the hoop axis, with the origin at the top face.
      const place = (m: M) => m.rotate(-40, 0, 0).translate(top[0], top[1], top[2])
      const hoopOuter = place(Manifold.cylinder(RING_L, RING_R, RING_R, 96).translate(0, 0, -RING_L))
      const bore = place(Manifold.union(
        Manifold.cylinder(RING_L + 2, BORE, BORE, 96).translate(0, 0, -RING_L - 1),
        Manifold.cylinder(SEAT_D + 0.01, BORE, SEAT_R, 96).translate(0, 0, -SEAT_D)))
      // Two gussets, one each side of the bore, joining the ring to the plate.
      const slab = (x0: number, x1: number) => Manifold.cube([x1 - x0, 400, 400], false).translate(x0, -200, -200)
      const gusset = (x0: number, x1: number) => Manifold.hull([
        hoopOuter.intersect(slab(x0, x1)),
        Manifold.cube([x1 - x0, 10, 70], false).translate(x0, 0, 25),
      ])
      const plate = Manifold.extrude(roundedRect(PW, PH, 8), T).rotate(90, 0, 0).translate(0, T, PH / 2)
      const holes = [[-35, 10], [35, 10], [-35, 100], [35, 100]].map(([x, z]) =>
        Manifold.union(
          Manifold.cylinder(T + 2, 2.2, 2.2, 32).rotate(-90, 0, 0).translate(x, -1, z),
          Manifold.cylinder(2.4, 2.2, 4.6, 32).rotate(-90, 0, 0).translate(x, T - 2.4 + 0.01, z)))
      const mount = Manifold.union([plate, hoopOuter, gusset(20, 30), gusset(-30, -20)])
        .subtract(bore).subtract(Manifold.union(holes))

      // Side by side, as printed: handle at the origin, flame to the right,
      // the mount to the left lying on its back (wall face down).
      return {
        handle,
        flame: flame.translate(100, 0, 0),
        'flame-spiral': flameSpiral.translate(200, 0, 0),
        mount: mount.rotate(90, 0, 0).translate(-100, PH / 2, 0),
      }
    },
    zones: [
      { id: 'rim', label: 'Rim text (raised, round the balcony)', part: 'handle', colour: 1, origin: [0, -46, 167], normal: [0, -1, 0], up: [0, 0, 1],
        width: 170, height: 18, mode: 'emboss', depth: 1.2, maxLines: 1, default: 'LIBERTY', font: 'Anton', wrap: { radius: 46 } },
    ],
  },
]

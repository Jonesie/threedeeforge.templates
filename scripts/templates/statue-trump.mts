import { Manifold, CrossSection, type M } from '../lib/manifold.mts'
import type { Tpl, Vec3 } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'statue-trump',
    name: 'Trump Statue',
    tags: ['statue', 'novelty', 'plinth'],
    notes: 'A figure on a hollow plinth, with a name and a caption on the nameplate.',
    printInstructions: 'A figure on a hollow plinth. Print the figure upright as placed with tree supports; the plinth base, top cap and front nameplate print separately.\n\n**Printing**\n- Print the figure upright as placed with tree supports on: the forward arm, thumb, chin and the hair sweep all overhang.\n- The plinth base is a hollow shell, open front and top. Print it upright.\n- Print the top cap and the front nameplate separately (the nameplate flat, face up, for the cleanest engraving).\n- 0.12 mm layers flatter the face.\n\n**Assembly**\n- Nothing is glued. The nameplate slides down into a slot behind the base\'s open front, and the cap sits on a friction-fit locating spigot, so the name can be swapped later by lifting the (unglued) cap off.\n\n**Colours**\n- Load the 3MF so the colour parts stay registered; with one colour, print the merged STLs.',
    // Stylised caricature (suit, long tie, hair swoop, thumbs-up) standing on
    // a 60 × 50 × 40 plinth. Z up, figure faces -Y. Text on the plinth front.
    // Plinth is 3 parts, none glued (issue #23): a hollow base shell
    // (open front/top) with a T-slot behind the front opening, a top cap
    // that friction-fits a locating spigot, and a front nameplate shaped to
    // slide down into the base's slot and lift out again to swap the text.
    parts: [
      { id: 'plinth-base', label: 'Plinth Base', colour: 0 },
      { id: 'plinth-top', label: 'Plinth Top', colour: 0 },
      { id: 'plinth-front', label: 'Plinth Front', colour: 0 },
      { id: 'shoes', label: 'Shoes', colour: 0 },
      { id: 'suit', label: 'Suit', colour: 5 },
      { id: 'shirt', label: 'Shirt', colour: 4 },
      { id: 'tie', label: 'Tie', colour: 3 },
      { id: 'skin', label: 'Skin', colour: 1 },
      { id: 'hair', label: 'Hair', colour: 2 },
    ],
    // issue #22: black plinth + shoes, blue suit, white shirt, red tie,
    // orange skin, yellow hair/text.
    colours: ['#222226', '#e67e22', '#f1c40f', '#c0392b', '#f4f4f0', '#2c3e50'],
    build: () => {
      const P = 40 // plinth height
      const SEG = 40
      // Ellipsoid and capsule helpers: everything organic is hulls of these.
      const ell = (rx: number, ry: number, rz: number, x: number, y: number, z: number) =>
        Manifold.sphere(1, SEG).scale([rx, ry, rz]).translate(x, y, z)
      const sph = (r: number, x: number, y: number, z: number) => ell(r, r, r, x, y, z)
      const capsule = (a: Vec3, b: Vec3, ra: number, rb = ra) => Manifold.hull([sph(ra, ...a), sph(rb, ...b)])

      // Plinth base: foot slab + a hollow shell (left, right, back walls
      // only) standing on it — open front and open top, so it prints upright
      // as a light shell instead of a solid block.
      const wallT = 3
      const boxH = P - 8 // 32
      const voidBackY = 25 - wallT   // inset from the back wall
      const voidFrontY = -25 - 5     // overshoot past the (open) front
      const boxVoid = Manifold.extrude(roundedRect(60 - 2 * wallT, voidBackY - voidFrontY, 1.5), boxH + 2)
        .translate(0, (voidBackY + voidFrontY) / 2, -1)
      // T-slot behind the open front (issue #23): a pair of full-height rails
      // just inside the void's front-left/front-right edges narrow the
      // opening for a thin strip at the very front. The nameplate's matching
      // wide "body" sits just behind that strip — too wide to pull forward
      // past the rails, but free to slide up/down since the rails only
      // occupy that one thin front slice, not the void's full depth.
      const slotClear = 0.3, slotInset = 2, slotDepth = 1.5
      const voidHalfW = (60 - 2 * wallT) / 2 // 27
      const railY0 = -25
      const rail = (side: 1 | -1) => Manifold.cube([slotInset, slotDepth, boxH], true)
        .translate(side * (voidHalfW - slotInset / 2), railY0 + slotDepth / 2, 4 + boxH / 2)
      const plinthBase = Manifold.union([
        Manifold.extrude(roundedRect(66, 56, 3), 4),
        Manifold.extrude(roundedRect(60, 50, 2), boxH).subtract(boxVoid).translate(0, 0, 4),
        rail(1), rail(-1),
      ])
      // Top cap, printed separately, no glue — a locating spigot on its
      // underside drops into the base's open top (clear of the back and
      // side walls, and short of the open front) with just enough clearance
      // to friction-fit rather than rattle, so the cap can be lifted off
      // again later instead of being a one-way glue joint.
      // Rounded-rect (not a plain cube) matching the void's own corner
      // radius: a sharp-cornered spigot at this clearance clipped past the
      // void's rounded back corners and overlapped the base there (caught by
      // npm run stl-check's overlap check).
      const spigotClear = 0.25
      const spigotFrontY = -20
      const spigotBackY = voidBackY - spigotClear
      const spigot = Manifold.extrude(roundedRect(60 - 2 * wallT - 2 * spigotClear, spigotBackY - spigotFrontY, 1.5), 6)
        .translate(0, (spigotBackY + spigotFrontY) / 2, 30)
      const plinthTop = Manifold.union([Manifold.extrude(roundedRect(64, 54, 3), 4).translate(0, 0, P - 4), spigot])
      // Front nameplate: a two-step "T" cross-section (thin front lip, wider
      // body behind) that engages the base's rails above — carries the
      // name/caption text, and prints flat, face up, for crisp engraving.
      const bodyW = 60 - 2 * wallT - 2 * slotClear // 53.4: the void's width, minus a slide clearance
      const lipW = bodyW - 2 * slotInset           // 49.4: narrow enough to pass between the rails
      const lip = Manifold.cube([lipW, slotDepth, boxH], true)
        .translate(0, railY0 + slotDepth / 2, 4 + boxH / 2)
      const body = Manifold.cube([bodyW, wallT - slotDepth, boxH], true)
        .translate(0, railY0 + slotDepth + (wallT - slotDepth) / 2, 4 + boxH / 2)
      const plinthFront = Manifold.union([lip, body])

      // Shoes (long, rounded toe): their own part/colour, separate from the
      // suit — the tapered trouser legs' hulls overlap the shoe volume by
      // design (so the two read as continuous), so the legs subtract the
      // shoes to stay disjoint once they're separate solids.
      const shoeHulls: M[] = []
      const legHulls: M[] = []
      for (const x of [-7.5, 7.5]) {
        shoeHulls.push(Manifold.hull([ell(5.5, 4.5, 3, x, 5, P + 3), ell(5.5, 5, 2.5, x, -8, P + 2.5)]))
        legHulls.push(Manifold.hull([ell(5.5, 5.5, 1, x, 0, P + 4), ell(6.5, 6.5, 1, x, 0, P + 38)]))
      }
      const shoesM = Manifold.union(shoeHulls)
      const suit: M[] = [Manifold.union(legHulls).subtract(shoesM)]
      // Jacket: broad shoulders, a bit of belly, tapering to the hips.
      let jacket = Manifold.hull([
        ell(16, 10, 1, 0, 0, P + 35),          // hem
        ell(18, 12.5, 3, 0, -1.5, P + 50),     // belly
        sph(6.5, -17, 0, P + 68), sph(6.5, 17, 0, P + 68), // shoulders
        ell(8, 7, 1, 0, 0, P + 72),            // collar
      ])
      // V opening down the front: recess 1.5 mm so shirt + tie read as a suit.
      const vee = Manifold.extrude(
        CrossSection.ofPolygons([[[-10, P + 74], [0, P + 46], [10, P + 74]]]), 4, // CCW
      ).rotate(90, 0, 0).translate(0, -10.5, 0) // XZ profile, spans y ∈ [-14.5, -10.5]
      jacket = jacket.subtract(vee)
      suit.push(jacket)
      // Shirt behind the opening with collar points; tie knot and long tie past the hem.
      const shirt = Manifold.union([
        Manifold.hull([ell(9, 2, 1, 0, -11.2, P + 72), ell(1.5, 2, 1, 0, -11.2, P + 47)]),
        Manifold.hull([sph(1.2, -1.5, -12.5, P + 72), sph(1.2, -6, -11.5, P + 71), sph(1.2, -1.5, -12, P + 68)]),
        Manifold.hull([sph(1.2, 1.5, -12.5, P + 72), sph(1.2, 6, -11.5, P + 71), sph(1.2, 1.5, -12, P + 68)]),
      ])
      const tie = Manifold.union([
        ell(3.2, 2.2, 2.6, 0, -12.6, P + 69),
        Manifold.hull([ell(2.5, 1.2, 1, 0, -12.6, P + 67), ell(3.5, 1.2, 1, 0, -12.8, P + 34), ell(1.5, 1.2, 1, 0, -12.8, P + 30)]),
      ])
      // Sleeves: left arm hanging, right arm bent forward.
      suit.push(capsule([-18, 0, P + 66], [-20, 1, P + 51], 4.5, 4))
      suit.push(capsule([-20, 1, P + 51], [-20, -4, P + 37], 4, 3.5))
      suit.push(capsule([18, 0, P + 66], [20, -5, P + 52], 4.5, 4))
      suit.push(capsule([20, -5, P + 52], [20, -22, P + 58], 4, 3.5))

      const skin: M[] = []
      // Hands: left relaxed, right fist with thumb up.
      skin.push(Manifold.hull([sph(3.5, -20, -4, P + 36), ell(3, 2.5, 5, -20, -5, P + 31)]))
      skin.push(Manifold.hull([sph(4.5, 20, -25, P + 59), ell(4, 3.5, 3, 20, -27, P + 56)]))
      skin.push(capsule([20, -25, P + 62], [20, -26, P + 69], 2, 1.7))
      // Neck, head (one hull so cheeks, jowls and chin blend), features.
      skin.push(capsule([0, 0, P + 68], [0, 0, P + 78], 5.5))
      const H = P + 90 // head centre
      skin.push(Manifold.hull([
        ell(12.5, 12, 12, 0, 0, H),                   // cranium
        ell(9.5, 9.5, 7, 0, -1, H - 9),               // jaw
        sph(3, -8.5, -8.5, H - 4), sph(3, 8.5, -8.5, H - 4), // cheeks
        sph(3, -7, -7, H - 10), sph(3, 7, -7, H - 10), // jowls
        ell(3.5, 2.5, 2.5, 0, -10, H - 12),           // chin
      ]))
      skin.push(
        ell(11, 4, 2.5, 0, -9.5, H + 2.5),            // brow ridge
        Manifold.hull([sph(2.4, 0, -13.5, H - 4), sph(1.6, 0, -11.5, H + 1)]), // nose
        ell(4.5, 1.6, 1.2, 0, -12.8, H - 7.5),        // pursed lips
        ell(1.8, 3.2, 4.5, -12.5, -0.5, H - 2), ell(1.8, 3.2, 4.5, 12.5, -0.5, H - 2), // ears
      )
      // Squinting eye sockets, cut after union so they read under the brow.
      const eyes = Manifold.union([ell(3, 2.5, 1.3, -4.5, -12.2, H - 0.5), ell(3, 2.5, 1.3, 4.5, -12.2, H - 0.5)])

      // Hair: helmet cap + the diagonal comb-over sweeping left→right, overhanging the brow.
      const hair = Manifold.union([
        Manifold.hull([
          ell(13.5, 13, 6.5, 0, 1, H + 8),
          ell(11, 6, 4, 0, 11, H + 3),                  // back
          sph(4, -13, -2, H + 4), sph(4, 13, -2, H + 4),  // sides over the ears
        ]),
        Manifold.hull([
          sph(6, -8, -6, H + 9), sph(5.5, 4, -11, H + 8),
          sph(4.5, 10, -12, H + 5), sph(4, -2, -16.5, H + 5), // front lip past the brow
        ]),
      ])

      // Make the parts disjoint in priority order so they print as clean
      // separate solids: tie over shirt over suit over skin over hair.
      const shirtM = shirt.subtract(tie)
      const suitM = Manifold.union(suit).subtract(tie).subtract(shirtM)
      const skinM = Manifold.union(skin).subtract(eyes).subtract(suitM).subtract(shirtM)
      const hairM = hair.subtract(skinM).subtract(suitM)
      return {
        'plinth-base': plinthBase, 'plinth-top': plinthTop, 'plinth-front': plinthFront,
        shoes: shoesM, suit: suitM, shirt: shirtM, tie, skin: skinM, hair: hairM,
      }
    },
    zones: [
      // width: the visible face is now the nameplate's narrow front "lip"
      // (issue #23's T-slot, 49.4mm wide) rather than the old 60mm-wide
      // flush panel — inset a few mm each side rather than running edge to edge.
      { id: 'name', label: 'Name', part: 'plinth-front', colour: 2, origin: [0, -25, 27], normal: [0, -1, 0], up: [0, 0, 1],
        width: 44, height: 10, mode: 'engrave', depth: 1, maxLines: 1, default: 'THE DONALD' },
      { id: 'caption', label: 'Caption', part: 'plinth-front', colour: 2, origin: [0, -25, 14], normal: [0, -1, 0], up: [0, 0, 1],
        width: 44, height: 14, mode: 'engrave', depth: 0.8, maxLines: 2, default: 'Nobody builds plinths\nlike I build plinths' },
    ],
  },
]

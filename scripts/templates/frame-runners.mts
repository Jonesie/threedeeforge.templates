import { Manifold, CrossSection } from '../lib/manifold.mts'
import { roundedRect } from '../lib/geom.mts'
import type { Zone, Tpl, XY, Vec3 } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'frame-runners',
    name: 'Picture Frame Runners',
    tags: ['frame', 'picture', 'kit', 'runner', 'modular'],
    notes: 'Build a picture frame of any size from very plain parts: square corner blocks, straight runners and T-shaped tongues that slide into slots in the runners. Scale a runner on X only to change its length, or on Y to make it thicker. Give the runners a repeating adornment or leave them plain.',
    printInstructions: `Print everything flat as placed, no supports.

**Parts to print for one frame**
- **Corner (square)**: 4 of these (square blocks, with a T-shaped sliding tongue on each of two neighbouring edges). The top has two levels: the two outer edges are 2 mm higher, matching the runners.
- **Corner (rounded)**: the same block with a 4 mm radius on the outside corner, for a softer look. Print four of these instead of the square ones (untick whichever corner style you do not want).
- **Runner**: 4 of these (2 for the top and bottom, 2 for the sides), each with a T-slot in both ends and a rebate (a 3 mm wide, 6 mm deep notch under a 2 mm front lip) along the inner edge, open at the back.
- **Turn button**: about 2 per runner (8 or more). A small plate with a screw hole, near one end.

**Sizing**
- The runner is 120 mm long and 20 mm wide. Scale a runner on **X only** to set its length (the opening is the runner length plus any gap), and scale it on **Y only** to make a wider or narrower moulding. Scale the corner on Y to match (so the corner and runners have the same width). Print the top and bottom runners at one length and the sides at another.
- The joint is a sliding T: a corner tongue has a narrow neck and a wider head, and the matching slot in the runner end is open top and bottom, so the pieces slide together vertically and the head stops them pulling apart. The corner tongue is 7.5 mm long; the runner slot is 30 mm deep.
- Scaling a runner on X scales its slot too. The slot's narrow mouth is short and its wide chamber long, so the tongue still fits from about **30% to 170%** of the length (a 36 mm to 204 mm runner). Outside that range the head will not clear the mouth or the chamber will not be deep enough.
- The tongue is 7 mm wide at the head and the slot 7.4 mm, so scale the corner on Y by the same amount as the runner and the tongue still fits.
- Leave the Z thickness alone: the grooves are cut to suit it.

**Adornment**
- The runner has an adornment that repeats five times along its length. Pick a symbol for a pattern, or leave it empty for a plain runner. It sits on the lower level, tight against the step, and is raised 2 mm so its top is level with the outside edge. Scaling the runner stretches the pattern with it.

**Holding the picture**
- The stack goes in from the back, front to back: glass, picture, backing board. It rests against the front lip, which holds the glass, and fits the rebate, which is 6 mm deep and takes the stack's outer 3 mm round the edge (the corner blocks have a matching notch). The stack can be up to 6 mm thick in all; if yours is thicker, scale the runner and corner Z up a little.
- Fix a turn button to the back face of the runner with a small screw (a no. 4 or 3 mm wood screw, about 8 mm long; pilot-drill 2 mm). Put the screw 4 mm back from the edge of the rebate and keep the short end of the button towards the runner's outer edge. Turned across the rebate, the long arm overlaps the backing by about 7 mm and holds it; turned along the runner, it clears the rebate so the backing can come out. Use two per side, anywhere along the runner. Nothing in the runner depends on its scale, so this works at any length or width.\n- If your stack is thinner than 6 mm, pack it out behind the backing with card so the back of the backing is level with the back of the runner and the buttons clamp it.

**Assembly**
1. Hold a corner beside the end of a runner, with the corner's tongue head just above (or below) the slot opening in the runner's face, then slide the corner along the thickness (up or down) until the two are flush. The slot is 0.2 mm wider than the tongue each side, so dry-fit first. The head locks behind the narrow mouth, so the pieces cannot pull apart sideways.
2. Add a drop of glue (cyanoacrylate or plastic cement) to the tongue before sliding together, or leave it dry to take the frame apart later.
3. Tongues and slots are straight through the thickness, so they print flat without supports.`,
    colours: ['#c9a227', '#1a1a1a'],
    parts: [
      { id: 'corner', label: 'Corner (square)', colour: 0, optional: true },
      { id: 'cornerRound', label: 'Corner (rounded)', colour: 0, optional: true },
      { id: 'runner', label: 'Runner', colour: 0 },
      { id: 'button', label: 'Turn button', colour: 1 },
    ],
    // 8 mm thick. Each corner has two T-shaped sliding tongues running the full height; each runner end has a matching T-slot,
    // open top and bottom, so the pieces slide together vertically and the head locks the joint against being pulled apart.
    // Everything is a straight extrusion in Z, so it prints flat with no supports.
    build: () => {
      const T = 8, W = 20, L = 120, STEP = 2, BAND = 6, POCKET = 3, DEPTH = 6
      // Tongue: neck TN long x 3 wide, then a 4 long x 7 wide head. Slot: neck SN long x 3.4 wide, then a chamber out to SD deep, 7.4 wide.
      // Scaling a runner on X scales SN and SD, so SN is short (the head still clears it up to ~1.7x) and SD long (still deep enough down to ~0.3x).
      const TN = 3.5, TH = 4, SN = 2, SD = 30, CLEAR = 0.2
      const tongue = () => Manifold.union([
        Manifold.cube([TN + 0.01, 3, T]).translate(-0.01, -1.5, 0),
        Manifold.cube([TH, 7, T]).translate(TN, -3.5, 0),
      ])
      const slot = () => Manifold.union([
        Manifold.cube([SN + 1.01, 3 + 2 * CLEAR, T + 4]).translate(-1, -(3 + 2 * CLEAR) / 2, -2),
        Manifold.cube([SD - SN, 7 + 2 * CLEAR, T + 4]).translate(SN, -(7 + 2 * CLEAR) / 2, -2),
      ])
      // Corner centred at (-70, 0): a tongue on each of the +x and +y edges (neighbouring edges).
      const cx = -70
      const makeCorner = (cy: number, radius: number) => {
        let c = Manifold.union([
          Manifold.cube([W, W, T]).translate(cx - W / 2, cy - W / 2, 0),
          Manifold.cube([BAND, W, STEP]).translate(cx - W / 2, cy - W / 2, T),
          Manifold.cube([W, BAND, STEP]).translate(cx - W / 2, cy - W / 2, T),
        ])
        if (radius > 0) {
          // Round the outside (-x, -y) corner by cutting away the square minus a circle at that corner.
          const cut = CrossSection.square([radius, radius]).subtract(CrossSection.circle(radius, 32).translate([radius, radius]))
          c = c.subtract(Manifold.extrude(cut, T + STEP + 2).translate(cx - W / 2, cy - W / 2, -1))
        }
        // Rebate corner: the square where the stack's corner reaches into the block, open at the back, with the top level as its roof.
        c = c.subtract(Manifold.cube([POCKET + 1, POCKET + 1, DEPTH + 1]).translate(cx + W / 2 - POCKET, cy + W / 2 - POCKET, -1))
        return Manifold.union([
          c,
          tongue().translate(cx + W / 2, cy, 0),
          tongue().rotate([0, 0, 90]).translate(cx, cy + W / 2, 0),
        ])
      }
      // Top surface has two levels: the outside edge band is STEP higher. The corner's outer edges are -x and -y.
      const corner = makeCorner(0, 0)
      const cornerRound = makeCorner(32, 4)
      // Runner centred at x = 10, along x, with a groove in each end.
      const rx = 10
      // Outer edge (-y) band is STEP higher. The inner edge (+y) has a rebate cut from the back, POCKET wide and DEPTH deep,
      // under a front lip (the 2 mm roof) that holds the glass; the stack loads from the back and turn buttons hold the backing.
      const runner = Manifold.union([
        Manifold.cube([L, W, T]).translate(rx - L / 2, -W / 2, 0),
        Manifold.cube([L, BAND, STEP]).translate(rx - L / 2, -W / 2, T),
      ]).subtract(Manifold.cube([L + 2, POCKET + 1, DEPTH + 1]).translate(rx - L / 2 - 1, W / 2 - POCKET, -1))
        .subtract(slot().translate(rx - L / 2, 0, 0))
        .subtract(slot().rotate([0, 0, 180]).translate(rx + L / 2, 0, 0))
      // Turn button: 14 x 6 x 2 plate with a 3.5 mm screw hole 3 mm from one end. The user screws it into the back face of a runner
      // wherever it suits (nothing in the runner depends on its scale), 4 mm from the rebate edge; turned across, the long arm
      // overlaps the backing by about 7 mm, and turned along the runner it clears the rebate.
      const button = Manifold.cube([14, 6, 2]).translate(-3, -3, 0).subtract(Manifold.cylinder(4, 1.75, 1.75, 24).translate(0, 0, -1)).translate(rx, 32, 0)
      return { corner, cornerRound, runner, button }
    },
    zones: [
      { id: 'pattern', label: 'Adornment (repeats along the runner)', kind: 'symbol', part: 'runner', colour: 1, origin: [-26, 2, 8], normal: [0, 0, 1], up: [0, 1, 0],
        width: 12, height: 12, mode: 'emboss', depth: 2, maxLines: 1, default: '',
        repeat: [1, 2, 3, 4].map((i): Vec3 => [i * 18, 0, 0]) },
    ],
  },
]

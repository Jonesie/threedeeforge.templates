import { Manifold, CrossSection, type M } from '../lib/manifold.mts'
import type { Tpl } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'coffin',
    name: 'Coffin',
    tags: ['memorial', 'novelty', 'halloween'],
    notes: 'A hollow coffin with a lift-off lid.',
    printInstructions: '**Printing**\n- Print the body as placed, open side up. It is a hollow shell, so no supports are needed.\n- The handles hang mid-air off the sides: printed together (3MF) they need supports.\n- Otherwise print the handles STL on its own (the six pieces lie flat) and glue them on.\n\n**Lid**\n- The lid drops on by its own locating spigot, no glue. Lift it off to reach the (empty) inside.',
    // Classic six-sided toe-pincher, lying flat, head at -X. 90 long, 40 at
    // the shoulders, 22 tall: a hollow shell with an open top, and a
    // separate bevelled lid that registers on a locating spigot (issue #26,
    // same mechanism as statue-trump's plinth-top/plinth-base) rather than
    // the two being fused into one solid piece.
    parts: [
      { id: 'body', label: 'Coffin', colour: 0 },
      { id: 'lid', label: 'Lid', colour: 0 },
      { id: 'handles', label: 'Handles', colour: 1 },
    ],
    colours: ['#7b4a2d', '#d4a017'],
    build: () => {
      const pts: [number, number][] = [[-45, -13], [-15, -20], [45, -10], [45, 10], [-15, 20], [-45, 13]]
      const profile = CrossSection.ofPolygons([pts])
      const bodyH = 14 // unchanged from the old solid box height
      const wallT = 2.5, floorT = 2
      // Hollow shell: the wall's inner face is the outer profile inset by
      // wallT: offsetting a polygon (rather than a sharp inset shape) keeps
      // the wall thickness uniform all the way round the irregular hexagon,
      // corners included.
      const innerProfile = profile.offset(-wallT, 'Round', 2, 32)
      const cavity = Manifold.extrude(innerProfile, bodyH - floorT + 2).translate(0, 0, floorT)
      const bodyShell = Manifold.extrude(profile, bodyH).subtract(cavity)

      // Lid: same tapered cap shape as before, now its own part. A spigot —
      // the cavity's own profile, inset a little further for a friction-fit
      // clearance — drops from its underside into the open shell so it
      // can't slide, the same "no glue" mechanism issue #23 built for the
      // Trump statue's plinth (rounded to match the shell's own corners
      // there too, for the same reason: a sharp-cornered spigot clipped a
      // rounded corner and overlapped the base — not a risk here since
      // this spigot's shape *is* the cavity's shape, just inset).
      const spigotClear = 0.25
      const spigotH = 4
      const spigotProfile = innerProfile.offset(-spigotClear, 'Round', 2, 32)
      const spigot = Manifold.extrude(spigotProfile, spigotH).translate(0, 0, bodyH - spigotH)
      const lidCap = Manifold.extrude(profile, 8, 1, 0, [0.9, 0.85]).translate(0, 0, bodyH)
      const lid = Manifold.union([lidCap, spigot])

      // Handles: a bar on two posts, standing 3 mm off each side edge at
      // mid-height — two on each long shoulder→foot edge, one on each
      // head→shoulder edge. Posts sink 0.5 mm into the body; the part is
      // then trimmed so it only touches. Mounted against the shell's outer
      // surface, same as when the body was solid — hollowing only removed
      // material on the inside, past the 0.5 mm the posts sink.
      const handles: M[] = []
      const along = (a: [number, number], b: [number, number], ts: number[]) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy)
        const ang = (Math.atan2(dy, dx) * 180) / Math.PI
        const nx = dy / len, ny = -dx / len // outward for edges traversed clockwise-from-inside
        for (const t of ts) {
          const ex = a[0] + dx * t, ey = a[1] + dy * t
          const h = Manifold.union([
            Manifold.cube([14, 2.5, 2.5], true).translate(0, -3.5, 0),
            Manifold.cube([2.5, 4.5, 2.5], true).translate(-4.5, -1.5, 0),
            Manifold.cube([2.5, 4.5, 2.5], true).translate(4.5, -1.5, 0),
          ]).rotate(0, 0, ang).translate(ex, ey, 7)
          // rotate(ang) maps local -Y to the outward normal for these edges
          void nx; void ny
          handles.push(h)
        }
      }
      along(pts[1], pts[2], [0.3, 0.7])   // right/lower long edge (y<0)
      along(pts[0], pts[1], [0.5])
      along(pts[4], pts[5], [0.5])        // upper edges traversed foot→head so -Y local = outward
      along(pts[3], pts[4], [0.3, 0.7])
      return { body: bodyShell, lid, handles: Manifold.union(handles).subtract(bodyShell) }
    },
    zones: [
      { id: 'icon', label: 'Adornment', kind: 'symbol', part: 'lid', colour: 1, origin: [-28, 0, 22], normal: [0, 0, 1], up: [0, 1, 0],
        width: 11, height: 11, mode: 'engrave', depth: 1, maxLines: 1, default: 'cross' },
      { id: 'name', label: 'Name', part: 'lid', colour: 1, origin: [5, 4, 22], normal: [0, 0, 1], up: [0, 1, 0],
        width: 52, height: 9, mode: 'engrave', depth: 1, maxLines: 1, default: 'R.I.P.' },
      { id: 'dates', label: 'Dates / line', part: 'lid', colour: 1, origin: [5, -6, 22], normal: [0, 0, 1], up: [0, 1, 0],
        width: 52, height: 7, mode: 'engrave', depth: 0.8, maxLines: 1, default: '1958 – 2058' },
    ],
  },
]

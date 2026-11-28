import { Manifold, CrossSection } from '../lib/manifold.mts'
import type { Tpl, XY } from '../lib/types.mts'
import { roundedRect } from '../lib/geom.mts'

export const templates: Tpl[] = [
  {
    id: 'headstone-classic',
    name: 'Classic Headstone',
    tags: ['memorial', 'garden'],
    notes: 'A headstone and base: two parts, printed separately and assembled by hand.',
    printInstructions: '**Printing**\n- The headstone prints lying flat, engraved/embossed face up (no rotation needed, no supports).\n- The base prints separately, as placed, no supports.\n- Printing the headstone flat rather than standing also means a multi-colour (AMS/MMU) print only swaps filament within the top ~1–2 mm of engraving/emboss depth, not across the whole standing height.\n\n**Assembly**\n- Stand the headstone up and push its tenon into the base’s socket, a firm friction fit.\n- Add a dot of glue if you want it permanent.',
    colours: ['#8b8f98', '#f4f4f0'],
    verified: true,
    parts: [
      { id: 'slab', label: 'Headstone', colour: 0 },
      { id: 'base', label: 'Base', colour: 0 },
    ],
    // Standing height is how the piece reads assembled: 60 wide (X), 10 thick
    // (Y-thickness/Z-thickness below), 80 tall with an arched top, on a
    // 70×20×8 base, text on the front face. But it's authored to *print*
    // lying flat, front face up — built standing (as before, tenon included)
    // then rotated -90° about X + dropped to the bed as one last step, so
    // the exported file needs no manual reorientation in the slicer. Verified
    // by slicing the actual exported STL: rests flat with zero warnings, and
    // the front face (with the engraving/emboss detail) faces up, not into
    // the bed. Printing flat like this also means a multi-colour print only
    // swaps filament within the shallow engrave/emboss depth near the top,
    // not across the whole 80 mm standing height.
    build: () => {
      const arch = CrossSection.union(
        CrossSection.square([60, 50], false),                       // 0..50 tall
        CrossSection.circle(30, 64).translate(30, 50),              // arch centred at 50
      )
      // extrude in XZ: build in XY then rotate so Y→Z, then push to y ∈ [-5, 5]
      const slabBody = Manifold.extrude(arch, 10).rotate(90, 0, 0).translate(-30, 5, 8)

      // Nearly the slab's full 60 mm width (58, not e.g. 40): a narrower centred tenon
      // leaves an unsupported shelf around it that OrcaSlicer flagged as a "floating
      // cantilever" when actually sliced. Full-width in X avoids that. TD must also
      // equal the slab's full 10 mm thickness (not recessed): the Y (thickness) axis
      // becomes the vertical axis once the slab lies flat, so a recessed tenon here
      // hangs above the bed instead of resting on it — a second, worse floating
      // cantilever, confirmed by slicing with auto-support on before this fix.
      const TW = 58, TD = 10, TH = 6          // tenon width (X) / depth (Y) / height (Z), in the standing frame
      const XY_CLEAR = 0.3, Z_CLEAR = 0.3    // per-side clearance so it's a firm push-fit, not a jam
      const tenon = Manifold.cube([TW, TD, TH], true).translate(0, 0, 8 - TH / 2)
      const socketH = TH + Z_CLEAR
      const socket = Manifold.cube([TW + 2 * XY_CLEAR, TD + 2 * XY_CLEAR, socketH], true).translate(0, 0, 8 - socketH / 2)

      // Rotate the whole standing slab+tenon down onto its back so the front
      // face (and the tenon, now a coplanar tab off one edge) lie flat and
      // print-ready — verified clean by slicing the real exported STL.
      const slab = Manifold.union(slabBody, tenon).rotate(-90, 0, 0).translate(0, 0, 5)
      // The slab now occupies roughly y ∈ [2, 88] lying flat (see above) — moved
      // out of the way in Y so the two don't overlap in the preview/export, the
      // same convention picture-frame's non-touching "stand" part already uses.
      const base = Manifold.extrude(roundedRect(70, 20, 3), 8).subtract(socket).translate(0, -30, 0)
      return { slab, base }
    },
    // Origins follow the same rotate(-90,0,0)+translate(0,0,5) applied to the
    // slab above: (x, y, z)_old -> (x, z, -y + 5). All three zones sat on the
    // old front face (normal [0,-1,0], up [0,0,1]), which becomes normal
    // [0,0,1] (faces up) / up [0,1,0] here; each old z becomes the new y.
    zones: [
      { id: 'icon', label: 'Adornment', kind: 'symbol', part: 'slab', colour: 1, origin: [0, 75, 10], normal: [0, 0, 1], up: [0, 1, 0],
        width: 14, height: 14, mode: 'engrave', depth: 1, maxLines: 1, default: 'dog' },
      { id: 'name', label: 'Name', part: 'slab', colour: 1, origin: [0, 56, 10], normal: [0, 0, 1], up: [0, 1, 0],
        width: 50, height: 12, mode: 'engrave', depth: 1.2, maxLines: 1, default: 'REX' },
      { id: 'epitaph', label: 'Epitaph', part: 'slab', colour: 1, origin: [0, 32, 10], normal: [0, 0, 1], up: [0, 1, 0],
        width: 50, height: 30, mode: 'engrave', depth: 0.8, maxLines: 4, default: '2011 – 2024\nGood boy' },
    ],
  },
]

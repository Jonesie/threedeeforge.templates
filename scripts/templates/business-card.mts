import { Manifold, CrossSection } from '../lib/manifold.mts'
import { roundedRect } from '../lib/geom.mts'
import type { Zone, Tpl, XY, Vec3 } from '../lib/types.mts'

export const templates: Tpl[] = [
  {
    id: 'business-card',
    name: 'Business Card (Personal)',
    tags: ['card', 'business', 'logo', 'gift'],
    notes: 'A thin, plain business card with an optional 1 mm border: a name and contact details raised on the left and a logo or picture on the right.',
    printInstructions: 'Print flat as placed, face up, no supports.\n\n**Colours**\n- Two parts: the card and an optional 1 mm border rim (untick Border to leave it off). The border is raised 0.4 mm like the text, so one filament does both. Pause at the layer where the raised detail starts and swap filament for a two-colour card, or print it in one colour.\n\n**Text**\n- Keep the contact details to three or four short lines: the text is sized to fill the box, so fewer words print larger and clearer. Anything under about 2.5 mm tall will not print cleanly.\n\n**Logo**\n- Pick a bold line drawing or silhouette and use the *solid* style; fine detail under 0.5 mm will not print.',
    // 85 x 55 x 1.2 card (credit-card-ish proportions) with rounded corners. Name and details left-aligned
    // on the left, picture zone on the right.
    colours: ['#f4f4f0', '#1a1a1a'],
    parts: [
      { id: 'card', label: 'Card', colour: 0 },
      { id: 'border', label: 'Border', colour: 1, optional: true },
    ],
    // The optional border is a 1 mm wide raised rim (0.4 mm, same as the text) round the edge, sitting on top of the card.
    build: () => {
      const outline = roundedRect(85, 55, 3)
      const card = Manifold.extrude(outline, 1.2)
      const border = Manifold.extrude(outline.subtract(outline.offset(-1, 'Round', 2, 32)), 0.4).translate(0, 0, 1.2)
      return { card, border }
    },
    published: false,
    zones: [
      { id: 'name', label: 'Name', align: 'left', part: 'card', colour: 1, origin: [-16, 15, 1.2], normal: [0, 0, 1], up: [0, 1, 0],
        width: 46, height: 9, mode: 'emboss', depth: 0.4, maxLines: 1, default: 'Peter Jones', font: 'Anton' },
      { id: 'details', label: 'Contact details', kind: 'richtext', align: 'left', part: 'card', colour: 1, origin: [-13, -8, 1.2], normal: [0, 0, 1], up: [0, 1, 0],
        width: 52, height: 28, mode: 'emboss', depth: 0.4, maxLines: 4, font: 'Fredoka',
        default: 'Director\n+64 21 123 4567\npeter@example.com\nthreedeeforge.com' },
      { id: 'logo', label: 'Logo', kind: 'image', part: 'card', colour: 1, origin: [28, 0, 1.2], normal: [0, 0, 1], up: [0, 1, 0],
        width: 24, height: 24, mode: 'emboss', depth: 0.4, maxLines: 1, default: '' },
    ],
  },
  {
    id: 'business-card-banner',
    name: 'Business Card (Banner)',
    tags: ['card', 'business', 'logo', 'banner'],
    notes: 'A thin, plain business card with an optional 1 mm border, a wide, short picture or logo banner across the top and a name and contact details underneath.',
    printInstructions: 'Print flat as placed, face up, no supports.\n\n**Colours**\n- Two parts: the card and an optional 1 mm border rim (untick Border to leave it off). The border is raised 0.4 mm like the text, so one filament does both. Pause at the layer where the raised detail starts and swap filament for a two-colour card, or print it in one colour.\n\n**Text**\n- Keep the contact details to three short lines: the text is sized to fill the box, so fewer words print larger and clearer. Anything under about 2.5 mm tall will not print cleanly.\n\n**Banner**\n- The banner is wide and short (75 x 16 mm), so a horizontal logo or wordmark works best. Pick a bold line drawing and use the *solid* style; fine detail under 0.5 mm will not print.',
    // 85 x 55 x 1.2 card. Banner picture zone across the top, then a name line and a contact details block, all centred.
    colours: ['#f4f4f0', '#1a1a1a'],
    parts: [
      { id: 'card', label: 'Card', colour: 0 },
      { id: 'border', label: 'Border', colour: 1, optional: true },
    ],
    // The optional border is a 1 mm wide raised rim (0.4 mm, same as the text) round the edge, sitting on top of the card.
    build: () => {
      const outline = roundedRect(85, 55, 3)
      const card = Manifold.extrude(outline, 1.2)
      const border = Manifold.extrude(outline.subtract(outline.offset(-1, 'Round', 2, 32)), 0.4).translate(0, 0, 1.2)
      return { card, border }
    },
    published: false,
    zones: [
      { id: 'banner', label: 'Banner', kind: 'image', part: 'card', colour: 1, origin: [0, 16, 1.2], normal: [0, 0, 1], up: [0, 1, 0],
        width: 75, height: 16, mode: 'emboss', depth: 0.4, maxLines: 1, default: '' },
      { id: 'name', label: 'Name', part: 'card', colour: 1, origin: [0, -2, 1.2], normal: [0, 0, 1], up: [0, 1, 0],
        width: 75, height: 8, mode: 'emboss', depth: 0.4, maxLines: 1, default: 'Peter Jones', font: 'Anton' },
      { id: 'details', label: 'Contact details', kind: 'richtext', align: 'center', part: 'card', colour: 1, origin: [0, -16, 1.2], normal: [0, 0, 1], up: [0, 1, 0],
        width: 75, height: 16, mode: 'emboss', depth: 0.4, maxLines: 3, font: 'Fredoka',
        default: 'Director\n+64 21 123 4567\npeter@example.com' },
    ],
  },
]

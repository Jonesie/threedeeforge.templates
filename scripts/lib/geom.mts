import { CrossSection } from './manifold.mts'

export const roundedRect = (w: number, h: number, r: number) =>
  CrossSection.square([w - 2 * r, h - 2 * r], true).offset(r, 'Round', 2, 32)

export const roundCorners = (c: CrossSection, r: number) => c.offset(-r, 'Round', 2, 24).offset(r, 'Round', 2, 24)
export const softenAll = (c: CrossSection, r: number) => roundCorners(c, r).offset(r, 'Round', 2, 24).offset(-r, 'Round', 2, 24)
export const poly = (pts: [number, number][]) => CrossSection.ofPolygons([pts])

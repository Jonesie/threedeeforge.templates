import type { Manifold as M } from 'manifold-3d'
export type { M }

export type Vec3 = [number, number, number]
export interface Zone {
  id: string; label: string; kind?: 'text' | 'richtext' | 'symbol' | 'qr' | 'image'; align?: 'left' | 'center' | 'right'; origin: Vec3; normal: Vec3; up: Vec3
  width: number; height: number; mode: 'emboss' | 'engrave'; depth: number
  maxLines: number; default: string; font?: string; part?: string; colour?: number; detached?: boolean
  /** qr only: palette index of the code and caption, and the thickness of that layer in mm. */
  fg?: number; layer?: number
  backing?: { offset: number; height: number }
  arc?: { radius: number; sweep: number; side: 'top' | 'bottom' }
  /** Extra placements, as [x, y, 0] offsets in the zone's own plane. */
  repeat?: Vec3[]
  /** Bend the content around a cylinder of this radius (axis parallel to `up`). */
  wrap?: { radius: number }
}
export interface PartMeta { id: string; label: string; colour?: number; /** The user gets a checkbox to switch this part on or off. */ optional?: boolean; /** With `optional`: false starts it switched off. */ enabled?: boolean }
export interface Tpl {
  id: string; name: string; tags: string[]; zones: Zone[]
  /** Single solid, or one solid per part (keyed by PartMeta.id). Parts must not overlap. */
  build: () => M | Record<string, M>
  parts?: PartMeta[]
  colours?: string[]
  /** Set once a real print has been checked; shows a badge in the gallery. */
  verified?: boolean
  /** GitHub username of the author; threedeeforge links to it. Defaults to DEFAULT_AUTHOR below. */
  author?: string
  /** Shown in the editor: a short description of the model. */
  notes?: string
  /** Markdown print / assembly instructions: the editor's Print instructions dialog and the zip README. */
  printInstructions?: string
  /** Parts must be printed together as placed; STL export is one merged file. */
  printInPlace?: boolean
  /** Set false to keep the template a draft (not mirrored to the live site). */
  published?: false
}

export type XY = [number, number]

/**
 * Generates the procedural templates with Manifold and writes
 * templates/<id>/{template.json,*.glb} (this repo's own copy — the
 * source of truth; the threedeeforge site never sees it directly, see README).
 * Real templates come from FreeCAD (freecad-src/); these exercise the
 * zone transform code with faces at various orientations.
 *
 * Each template lives in scripts/templates/<name>.mts and exports `templates: Tpl[]`;
 * shared code is in scripts/lib/.
 *
 * Run from the repo root:
 *   npm run gen                    build every template
 *   npm run gen -- <id> [<id>…]    build only the named template ids
 */
import { readdirSync } from 'node:fs'
import type { Tpl } from './lib/types.mts'
import { writeTemplate } from './lib/write.mts'

const dir = new URL('./templates/', import.meta.url)
const all: Tpl[] = []
for (const f of readdirSync(dir).filter((f) => f.endsWith('.mts')).sort())
  all.push(...((await import(new URL(f, dir).href)) as { templates: Tpl[] }).templates)

const ids = process.argv.slice(2)
const unknown = ids.filter((id) => !all.some((t) => t.id === id))
if (unknown.length) throw new Error(`unknown template id(s): ${unknown.join(', ')}\nknown: ${all.map((t) => t.id).join(', ')}`)
for (const t of all) if (!ids.length || ids.includes(t.id)) writeTemplate(t)

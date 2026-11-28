import { mkdirSync, writeFileSync } from 'node:fs'
import { writeGlb } from '../glb.mts'
import { Manifold, type M } from './manifold.mts'
import type { Tpl } from './types.mts'

/** GitHub username used for templates with no explicit `author`. */
const DEFAULT_AUTHOR = 'Jonesie'
const AUTHOR_FULL = 'Peter Jones (Jonesie)'
const LICENSE_ID = 'CC-BY-NC-SA-4.0'
const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
const REPO_URL = 'https://github.com/Jonesie/threedeeforge.templates'

export function writeTemplate(t: Tpl, root = './templates') {
  const dir = `${root}/${t.id}`
  mkdirSync(dir, { recursive: true })
  const built = t.build()
  const solids: Record<string, M> = built instanceof Manifold ? { mesh: built } : built
  let tris = 0
  for (const [pid, m] of Object.entries(solids)) {
    if (m.status() !== 'NoError') throw new Error(`${t.id}/${pid}: ${m.status()}`)
    const mesh = m.getMesh()
    const positions = new Float32Array(mesh.numVert * 3)
    for (let i = 0; i < mesh.numVert; i++)
      for (let k = 0; k < 3; k++) positions[i * 3 + k] = mesh.vertProperties[i * mesh.numProp + k]
    writeFileSync(`${dir}/${pid}.glb`, writeGlb(positions, new Uint32Array(mesh.triVerts), {
      copyright: `© ${AUTHOR_FULL}. ${LICENSE_ID} (noncommercial, share-alike) — ${LICENSE_URL}`,
      extras: { license: LICENSE_ID, author: t.author ? t.author : AUTHOR_FULL, source: `${REPO_URL}/tree/main/templates/${t.id}` },
    }))
    tris += mesh.numTri
  }
  const json: Record<string, unknown> = { id: t.id, name: t.name, units: 'mm', tags: t.tags, author: t.author ?? DEFAULT_AUTHOR }
  if (t.parts) {
    for (const p of t.parts) if (!solids[p.id]) throw new Error(`${t.id}: build() returned no solid for part ${p.id}`)
    json.parts = t.parts.map((p) => ({ ...p, mesh: `${p.id}.glb` }))
  } else {
    json.mesh = 'mesh.glb'
  }
  if (t.colours) json.colours = t.colours
  if (t.verified) json.verified = true
  if (t.notes) json.notes = t.notes
  if (t.printInstructions) json.printInstructions = t.printInstructions
  if (t.printInPlace) json.printInPlace = true
  if (t.published === false) json.published = false
  json.zones = t.zones
  writeFileSync(`${dir}/template.json`, JSON.stringify(json, null, 2) + '\n')
  console.log(t.id.padEnd(18), String(tris).padStart(6), 'tris', Object.keys(solids).join(','))
}

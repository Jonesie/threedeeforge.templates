import Module, { type Manifold as M, type CrossSection as CS } from 'manifold-3d'

const wasm = await Module()
wasm.setup()
export const { Manifold, CrossSection } = wasm
export type CrossSection = CS
export type { M }

import type { ExperiencePack, PackId } from "./types";

/**
 * Registro estático de imports dinámicos (§5.1).
 * Solo se descarga el pack del programa; no hay Module Federation.
 */
export const packLoaders = {
  essential: () => import("./essential"),
  journey: () => import("./journey"),
} satisfies Record<PackId, () => Promise<{ default: ExperiencePack }>>;

export async function loadPack(id: PackId): Promise<ExperiencePack> {
  const mod = await packLoaders[id]();
  return mod.default;
}

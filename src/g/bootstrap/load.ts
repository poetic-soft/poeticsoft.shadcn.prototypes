import type { NavItem } from "../packs/types";
import type { BootstrapFile, ProgramBootstrap } from "./types";

const BOOTSTRAP_URL = `${import.meta.env.BASE_URL}bootstrap/programs.json`;

/**
 * Siempre refetch: en el prototipo queremos que editar
 * apps/g/bootstrap/programs.json se note al navegar/recargar.
 */
export async function loadBootstrap(): Promise<BootstrapFile> {
  const res = await fetch(BOOTSTRAP_URL, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Bootstrap HTTP ${res.status}: ${BOOTSTRAP_URL}`);
  }
  return (await res.json()) as BootstrapFile;
}

/** @deprecated Ya no hay caché en memoria. */
export function clearBootstrapCache() {}

export async function listPrograms(): Promise<ProgramBootstrap[]> {
  const file = await loadBootstrap();
  return file.programs;
}

export async function getProgramBootstrap(
  slug: string,
): Promise<ProgramBootstrap | undefined> {
  const file = await loadBootstrap();
  return file.programs.find((p) => p.slug === slug);
}

/** Nav del JSON → NavItem del pack; labels desde theme.lexicon; respeta features. */
export function resolveNav(program: ProgramBootstrap): NavItem[] {
  return program.navigation
    .filter((item) => {
      if (item.key === "journey") return program.features.journey !== false;
      if (item.key === "rankings") return program.features.rankings !== false;
      return true;
    })
    .map((item) => ({
      to: item.to,
      params: item.params,
      end: item.end,
      label: program.theme.lexicon[item.key] ?? item.key,
    }));
}

export function applyTokensPreset(tokensId: string) {
  const el = document.getElementById("ds-tokens") as HTMLLinkElement | null;
  if (el) el.href = `/prototipo/tokens/${tokensId}.css`;
}

import type { Catalog, TenantFile } from "../router/types";

export async function fetchJson<T>(path: string): Promise<T> {
  const url = `${import.meta.env.BASE_URL}${path}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${url}`);
  }
  return (await res.json()) as T;
}

export function applyTokens(tokensId: string) {
  const el = document.getElementById("ds-tokens") as HTMLLinkElement | null;
  if (el) el.href = `/prototipo/tokens/${tokensId}.css`;
}

export async function loadCatalog(): Promise<Catalog> {
  return fetchJson<Catalog>("tenants/index.json");
}

export async function loadTenant(id: string): Promise<TenantFile> {
  return fetchJson<TenantFile>(`tenants/${id}.json`);
}

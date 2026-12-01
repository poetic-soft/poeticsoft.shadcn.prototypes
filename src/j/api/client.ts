const API_BASE = `${import.meta.env.BASE_URL}api`;

const MOCK_LATENCY_MS = 200;

async function getJson<T>(path: string): Promise<T> {
  await new Promise((r) => setTimeout(r, MOCK_LATENCY_MS));
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${path}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  programs: () =>
    getJson<import("./types").ProgramsListResponse>("/programs.json"),
  home: (slug: string) =>
    getJson<import("./types").ProgramHome>(`/programs/${slug}/home.json`),
  racha: (slug: string) =>
    getJson<import("./types").ProgramRacha>(`/programs/${slug}/racha.json`),
  insignias: (slug: string) =>
    getJson<import("./types").ProgramInsignias>(
      `/programs/${slug}/insignias.json`,
    ),
  puntos: (slug: string) =>
    getJson<import("./types").ProgramPuntos>(`/programs/${slug}/puntos.json`),
  rankings: (slug: string) =>
    getJson<import("./types").ProgramRankings>(
      `/programs/${slug}/rankings.json`,
    ),
};

const API_BASE = `${import.meta.env.BASE_URL}api`;

/** Delay artificial para ver pendingComponent / states de Query. */
const MOCK_LATENCY_MS = 400;

async function getJson<T>(path: string): Promise<T> {
  await new Promise((r) => setTimeout(r, MOCK_LATENCY_MS));
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${path}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  programs: () => getJson<import("./types").ProgramsListResponse>("/programs.json"),
  home: (slug: string) =>
    getJson<import("./types").ProgramHome>(`/programs/${slug}/home.json`),
  journey: (slug: string) =>
    getJson<import("./types").ProgramJourney>(`/programs/${slug}/journey.json`),
  ranking: (slug: string, rankingKey: string) =>
    getJson<import("./types").ProgramRanking>(
      `/programs/${slug}/rankings/${rankingKey}.json`,
    ),
};

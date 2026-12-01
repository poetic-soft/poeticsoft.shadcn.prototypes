/** Query keys por dominio (§8 datos / api-client). */
export const queryKeys = {
  programs: {
    all: ["programs"] as const,
    list: () => [...queryKeys.programs.all, "list"] as const,
  },
  program: {
    all: (slug: string) => ["program", slug] as const,
    home: (slug: string) => [...queryKeys.program.all(slug), "home"] as const,
    journey: (slug: string) =>
      [...queryKeys.program.all(slug), "journey"] as const,
    ranking: (slug: string, key: string) =>
      [...queryKeys.program.all(slug), "ranking", key] as const,
  },
};

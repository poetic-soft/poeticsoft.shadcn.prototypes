export const queryKeys = {
  programs: {
    all: ["j", "programs"] as const,
    list: () => [...queryKeys.programs.all, "list"] as const,
  },
  program: {
    all: (slug: string) => ["j", "program", slug] as const,
    home: (slug: string) => [...queryKeys.program.all(slug), "home"] as const,
    racha: (slug: string) => [...queryKeys.program.all(slug), "racha"] as const,
    insignias: (slug: string) =>
      [...queryKeys.program.all(slug), "insignias"] as const,
    puntos: (slug: string) =>
      [...queryKeys.program.all(slug), "puntos"] as const,
    rankings: (slug: string) =>
      [...queryKeys.program.all(slug), "rankings"] as const,
  },
};

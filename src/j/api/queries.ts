import { queryOptions } from "@tanstack/react-query";
import { api } from "./client";
import { queryKeys } from "./keys";

export const programsListQuery = () =>
  queryOptions({
    queryKey: queryKeys.programs.list(),
    queryFn: () => api.programs(),
  });

export const programHomeQuery = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.program.home(slug),
    queryFn: () => api.home(slug),
  });

export const programRachaQuery = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.program.racha(slug),
    queryFn: () => api.racha(slug),
  });

export const programInsigniasQuery = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.program.insignias(slug),
    queryFn: () => api.insignias(slug),
  });

export const programPuntosQuery = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.program.puntos(slug),
    queryFn: () => api.puntos(slug),
  });

export const programRankingsQuery = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.program.rankings(slug),
    queryFn: () => api.rankings(slug),
  });

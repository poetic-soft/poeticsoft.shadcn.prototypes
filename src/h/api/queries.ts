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

export const programJourneyQuery = (slug: string) =>
  queryOptions({
    queryKey: queryKeys.program.journey(slug),
    queryFn: () => api.journey(slug),
  });

export const programRankingQuery = (slug: string, rankingKey: string) =>
  queryOptions({
    queryKey: queryKeys.program.ranking(slug, rankingKey),
    queryFn: () => api.ranking(slug, rankingKey),
  });

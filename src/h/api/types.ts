export type ProgramListItem = {
  slug: string;
  title: string;
  summary: string;
};

export type ProgramsListResponse = {
  programs: ProgramListItem[];
};

export type ProgramHome = {
  slug: string;
  title: string;
  greeting: string;
  xp: number;
  level: number;
  nextUnit: string;
};

export type JourneyUnit = {
  id: string;
  title: string;
  progress: number;
  status: "done" | "active" | "locked";
};

export type ProgramJourney = {
  slug: string;
  units: JourneyUnit[];
};

export type RankingRow = {
  rank: number;
  name: string;
  score: number;
  isMe?: boolean;
};

export type ProgramRanking = {
  slug: string;
  rankingKey: string;
  title: string;
  updatedAt: string;
  rows: RankingRow[];
};

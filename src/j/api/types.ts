export type ProgramListItem = {
  slug: string;
  title: string;
  summary: string;
};

export type ProgramsListResponse = {
  programs: ProgramListItem[];
};

export type MilestoneTrigger = "metric" | "api" | "streak";

export type StoryMilestone = {
  id: string;
  name: string;
  description?: string | null;
  trigger: MilestoneTrigger;
  progress?: number;
  rarity?: number;
  achievedAt: string | null;
};

export type StreakPeriod = {
  periodStart: string;
  periodEnd: string;
  usedFreeze?: boolean;
};

export type PointsBoostData = {
  name: string;
  status: "active" | "scheduled" | "finished";
  description?: string;
  multiplier: number;
  endDate?: string;
};

export type ProgramHome = StoryHome | StatusHome;

type StoryHome = {
  focus?: "story";
  slug: string;
  kicker: string;
  title: string;
  intro: string;
  pointsName: string;
  pointsTotal: number;
  streakLength: number;
  streakSubtitle: string;
  streakTitle: string;
  currentStreak: number;
  longestStreak: number;
  streakTotal: number;
  streakAction: string;
  howItWorksTitle: string;
  howItWorksItems: string[];
  streak: StreakPeriod[];
  boost: PointsBoostData;
  boostCta: string;
  milestones: StoryMilestone[];
  highlightedIds: string[];
  unlockedLabel: string;
  listTitle: string;
  seeAllLabel: string;
};

export type StatusBoard = {
  id: string;
  kind: "podium" | "rankings" | "card";
  title: string;
  caption?: string;
  fromDate?: string;
  toDate?: string;
  podiumSize?: "sm" | "default" | "lg";
  medalStyle?: "classic" | "modern" | "minimal";
  showPagination?: boolean;
  rankings: RankingRow[];
  podium?: RankingRow[];
};

export type StatusHome = {
  focus: "status";
  slug: string;
  kicker: string;
  title: string;
  intro: string;
  currentUserId: string;
  boards: StatusBoard[];
};

export type ProgramRacha = {
  slug: string;
  kicker: string;
  title: string;
  intro: string;
  referenceDate: string;
  month: string;
  badge: {
    length: number;
    subtitle: string;
  };
  card: {
    title: string;
    currentStreak: number;
    longestStreak: number;
    total: number;
    actionLabel: string;
    howItWorksTitle: string;
    howItWorksItems: string[];
  };
  streak: StreakPeriod[];
  monthTitle: string;
  yearTitle: string;
};

export type ProgramInsignias = {
  slug: string;
  kicker: string;
  title: string;
  intro: string;
  milestones: StoryMilestone[];
  celebrationId: string;
  celebrateLabel: string;
  confirmLabel: string;
  shareLabel: string;
  samplesTitle: string;
};

export type PointsLevel = {
  id: string;
  name: string;
  description?: string;
  points: number;
  iconType?:
    | "beginner"
    | "novice"
    | "intermediate"
    | "professional"
    | "expert"
    | "master"
    | "grand-master"
    | "enlightened";
  subLevels?: { name: string; points: number }[];
};

export type PointsAward = {
  id: string;
  awarded: number;
  date: string;
  total: number;
  trigger: {
    id: string;
    type: string;
    points: number;
    metricName?: string | null;
  };
};

export type PointsChartPoint = {
  date: string;
  total: number;
  change: number;
};

export type ProgramPuntos = {
  slug: string;
  kicker: string;
  title: string;
  intro: string;
  pointsName: string;
  pointsTotal: number;
  chartTitle: string;
  chart: PointsChartPoint[];
  levels: { value: number; color: string }[];
  boost: PointsBoostData;
  boostCta: string;
  awards: PointsAward[];
  levelList: PointsLevel[];
  levelTimeline: PointsLevel[];
  currentLevelLabel: string;
  listIntro: string;
  timelineIntro: string;
};

export type RankingRow = {
  userId: string;
  userName: string;
  rank: number;
  value: number;
  byline?: string;
  rankChange?: number;
};

export type RankingRun = {
  id: string;
  label: string;
  title: string;
  fromDate: string;
  toDate: string;
  podium: RankingRow[];
  rankings: RankingRow[];
};

export type ProgramRankings = {
  slug: string;
  kicker: string;
  title: string;
  intro: string;
  currentUserId: string;
  selectedRunId: string;
  runs: RankingRun[];
  boards?: StatusBoard[];
};

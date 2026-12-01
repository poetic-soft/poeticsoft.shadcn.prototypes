import type { ReactNode } from "react";

export type PackId = "essential" | "journey";

export type NavItem = {
  to: "/p/$program" | "/p/$program/journey" | "/p/$program/rankings/$ranking";
  params?: { ranking?: string };
  label: string;
  end?: boolean;
};

export type HomeProps = {
  programSlug: string;
  programTitle: string;
  tagline?: string;
  themeId?: string;
};

export type JourneyProps = {
  programSlug: string;
};

export type RankingsProps = {
  programSlug: string;
  rankingKey: string;
};

export type ExperiencePack = {
  id: PackId;
  label: string;
  Layout: React.FC<{
    programSlug: string;
    programTitle: string;
    nav: NavItem[];
    children: ReactNode;
  }>;
  screens: {
    Home: React.FC<HomeProps>;
    Journey: React.FC<JourneyProps>;
    Rankings: React.FC<RankingsProps>;
  };
  widgetVariants: {
    ranking: "table" | "podium";
  };
};

/** @deprecated Usar ProgramBootstrap en bootstrap/types.ts */
export type ProgramDef = {
  slug: string;
  title: string;
  packId: PackId;
};

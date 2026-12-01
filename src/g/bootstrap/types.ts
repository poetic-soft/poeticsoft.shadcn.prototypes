import type { PackId } from "../packs/types";

/** Claves de nav que el JSON puede nombrar (catálogo fijo de rutas). */
export type NavKey = "home" | "journey" | "rankings";

export type BootstrapNavItem = {
  key: NavKey;
  to: "/p/$program" | "/p/$program/journey" | "/p/$program/rankings/$ranking";
  params?: { ranking?: string };
  end?: boolean;
};

export type ProgramTheme = {
  id: string;
  tagline: string;
  lexicon: Partial<Record<NavKey, string>>;
};

/** Un programa resuelto: lo que vendría de /me/programs/{id}. */
export type ProgramBootstrap = {
  slug: string;
  title: string;
  packId: PackId;
  /** Preset en /prototipo/tokens/{tokens}.css */
  tokens: string;
  theme: ProgramTheme;
  navigation: BootstrapNavItem[];
  features: {
    journey?: boolean;
    rankings?: boolean;
  };
};

export type BootstrapFile = {
  programs: ProgramBootstrap[];
};

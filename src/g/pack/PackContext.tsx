import { createContext, useContext } from "react";
import type { ProgramBootstrap } from "../bootstrap/types";
import type { ExperiencePack } from "../packs/types";

export type PackContextValue = {
  pack: ExperiencePack;
  /** Config runtime del programa (JSON bootstrap). */
  program: ProgramBootstrap;
};

const PackContext = createContext<PackContextValue | null>(null);

export function PackProvider({
  value,
  children,
}: {
  value: PackContextValue;
  children: React.ReactNode;
}) {
  return <PackContext.Provider value={value}>{children}</PackContext.Provider>;
}

export function usePackContext(): PackContextValue {
  const ctx = useContext(PackContext);
  if (!ctx) {
    throw new Error("usePackContext debe usarse bajo PackProvider");
  }
  return ctx;
}

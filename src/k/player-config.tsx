import { createContext, useContext, type ReactNode } from "react";
import type { Catalog, MenuItem, TenantFile } from "./router/types";

export interface PlayerConfig {
  catalog: Catalog;
  tenant: TenantFile;
  menu: MenuItem[];
}

const PlayerConfigContext = createContext<PlayerConfig | null>(null);

export function PlayerConfigProvider({
  value,
  children,
}: {
  value: PlayerConfig;
  children: ReactNode;
}) {
  return (
    <PlayerConfigContext.Provider value={value}>
      {children}
    </PlayerConfigContext.Provider>
  );
}

export function usePlayerConfig() {
  const value = useContext(PlayerConfigContext);
  if (!value) throw new Error("PlayerConfig ausente");
  return value;
}

export function switchTenant(id: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("tenant", id);
  url.pathname = import.meta.env.BASE_URL;
  url.hash = "";
  window.location.assign(url.toString());
}

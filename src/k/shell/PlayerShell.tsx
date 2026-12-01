import { Outlet } from "@tanstack/react-router";
import { Dock } from "./Dock";
import { TenantSwitch } from "./TenantSwitch";
import { usePlayerConfig } from "../player-config";

export default function PlayerShell() {
  const { tenant, menu } = usePlayerConfig();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background text-foreground">
      <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Player</p>
          <h1 className="truncate text-base font-semibold">{tenant.label}</h1>
        </div>
        <TenantSwitch />
      </header>
      <main className="flex-1 px-4 py-4">
        <Outlet />
      </main>
      <Dock items={menu} />
    </div>
  );
}

import { useEffect, useState } from "react";
import {
  Link,
  Outlet,
  createRootRoute,
  useRouterState,
} from "@tanstack/react-router";
import { Button } from "@prototipos/ui/components/button";
import { Label } from "@prototipos/ui/components/label";
import { Separator } from "@prototipos/ui/components/separator";
import { cn } from "@prototipos/ui/lib/utils";
import type { ProgramBootstrap } from "../bootstrap/types";
import { applyTokensPreset, listPrograms } from "../bootstrap/load";

const TOKEN_OPTIONS = [
  { id: "a-a", label: "a-a (azul)" },
  { id: "a-b", label: "a-b (violeta)" },
  { id: "b-a", label: "b-a (verde)" },
  { id: "b-b", label: "b-b (rosa)" },
] as const;

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const [dark, setDark] = useState(false);
  const [tokens, setTokens] = useState("a-b");
  const [programs, setPrograms] = useState<ProgramBootstrap[]>([]);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    applyTokensPreset(tokens);
  }, [tokens]);

  useEffect(() => {
    listPrograms().then(setPrograms).catch(() => setPrograms([]));
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground font-sans p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold">App G</h1>
              <p className="text-sm text-muted-foreground">
                Bootstrap JSON + ExperiencePack · personalización sin rebuild
              </p>
            </div>
            <Button variant="outline" onClick={() => setDark((v) => !v)}>
              {dark ? "Light" : "Dark"}
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:max-w-xs">
            <Label htmlFor="tokens">
              Override tokens (el programa aplica el suyo al entrar)
            </Label>
            <select
              id="tokens"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
              value={tokens}
              onChange={(e) => setTokens(e.target.value)}
            >
              {TOKEN_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <nav className="flex flex-wrap gap-2">
            <Link
              to="/"
              className={cn(
                "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm",
                pathname === "/" || pathname === ""
                  ? "bg-primary text-primary-foreground border-transparent"
                  : "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              Programas
            </Link>
            {programs.map((p) => (
              <Link
                key={p.slug}
                to="/p/$program"
                params={{ program: p.slug }}
                className={cn(
                  "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm",
                  pathname.startsWith(`/p/${p.slug}`)
                    ? "bg-primary text-primary-foreground border-transparent"
                    : "hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {p.title}
              </Link>
            ))}
          </nav>

          <p className="font-mono text-xs text-muted-foreground">
            pathname: {pathname || "/"}
          </p>
        </header>

        <Separator />

        <Outlet />
      </div>
    </main>
  );
}

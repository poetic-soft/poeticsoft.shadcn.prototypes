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

const TOKEN_OPTIONS = [
  { id: "a-a", label: "a-a (azul)" },
  { id: "a-b", label: "a-b (violeta)" },
  { id: "b-a", label: "b-a (verde)" },
  { id: "b-b", label: "b-b (rosa)" },
] as const;

const NAV = [
  { to: "/", label: "Home", match: "/" },
  { to: "/ranking", label: "Ranking", match: "/ranking" },
  { to: "/profile", label: "Perfil", match: "/profile" },
  { to: "/self-eval", label: "Autoevaluación", match: "/self-eval" },
] as const;

function setTokensHref(id: string) {
  const el = document.getElementById("ds-tokens") as HTMLLinkElement | null;
  if (el) el.href = `/prototipo/tokens/${id}.css`;
}

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const [dark, setDark] = useState(false);
  const [tokens, setTokens] = useState("a-b");
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    setTokensHref(tokens);
  }, [tokens]);

  return (
    <main className="min-h-screen bg-background text-foreground font-sans p-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold">App F</h1>
              <p className="text-sm text-muted-foreground">
                TanStack Router · split plano + anidado (/p/$program)
              </p>
            </div>
            <Button variant="outline" onClick={() => setDark((v) => !v)}>
              {dark ? "Light" : "Dark"}
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:max-w-xs">
            <Label htmlFor="tokens">Preset tokens</Label>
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
            {NAV.map((item) => {
              const active =
                item.match === "/"
                  ? pathname === "/" || pathname === ""
                  : pathname === item.match ||
                    pathname.startsWith(`${item.match}/`);
              return (
                <Link
                  key={item.match}
                  to={item.to}
                  className={cn(
                    "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm transition-colors",
                    active
                      ? "bg-primary text-primary-foreground border-transparent"
                      : "bg-background hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/p/$program"
              params={{ program: "espacio" }}
              className={cn(
                "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm transition-colors",
                pathname.startsWith("/p/")
                  ? "bg-primary text-primary-foreground border-transparent"
                  : "bg-background hover:bg-accent hover:text-accent-foreground",
              )}
            >
              Programa
            </Link>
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

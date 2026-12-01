import { useEffect, useState } from "react";
import type { QueryClient } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  createRootRouteWithContext,
  useRouterState,
} from "@tanstack/react-router";
import { Button } from "@prototipos/ui/components/button";
import { Label } from "@prototipos/ui/components/label";
import { Separator } from "@prototipos/ui/components/separator";
import { cn } from "@prototipos/ui/lib/utils";

export type RouterAppContext = {
  queryClient: QueryClient;
};

const TOKEN_OPTIONS = [
  { id: "a-a", label: "a-a (azul)" },
  { id: "a-b", label: "a-b (violeta)" },
  { id: "b-a", label: "b-a (verde)" },
  { id: "b-b", label: "b-b (rosa)" },
] as const;

function setTokensHref(id: string) {
  const el = document.getElementById("ds-tokens") as HTMLLinkElement | null;
  if (el) el.href = `/prototipo/tokens/${id}.css`;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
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

  const onIndex = pathname === "/" || pathname === "";

  return (
    <main className="min-h-screen bg-background text-foreground font-sans p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold">App J</h1>
              <p className="text-sm text-muted-foreground">
                Trophy · racha, insignias, oficio y ranking en el onboarding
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
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={tokens}
              onChange={(e) => setTokens(e.target.value)}
            >
              {TOKEN_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <nav className="flex flex-wrap gap-2">
            <Link
              to="/"
              className={cn(
                "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm",
                onIndex
                  ? "bg-primary text-primary-foreground border-transparent"
                  : "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              Programas
            </Link>
            <Link
              to="/p/$program"
              params={{ program: "integracion" }}
              className={cn(
                "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm",
                pathname.startsWith("/p/integracion")
                  ? "bg-primary text-primary-foreground border-transparent"
                  : "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              Integración
            </Link>
            <Link
              to="/p/$program"
              params={{ program: "estado-general" }}
              className={cn(
                "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm",
                pathname.startsWith("/p/estado-general")
                  ? "bg-primary text-primary-foreground border-transparent"
                  : "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              Estado general
            </Link>
          </nav>
        </header>
        <Separator />
        <Outlet />
      </div>
    </main>
  );
}

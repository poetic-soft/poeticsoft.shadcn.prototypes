import { useEffect, useState } from "react";
import {
  Link,
  Outlet,
  createRootRoute,
  useRouterState,
} from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@prototipos/ui/components/button";
import { Label } from "@prototipos/ui/components/label";
import { Separator } from "@prototipos/ui/components/separator";
import { cn } from "@prototipos/ui/lib/utils";
import { transitionFor } from "../motion/preset";

const TOKEN_OPTIONS = [
  { id: "a-a", label: "a-a (azul)" },
  { id: "a-b", label: "a-b (violeta)" },
  { id: "b-a", label: "b-a (verde)" },
  { id: "b-b", label: "b-b (rosa)" },
] as const;

const NAV = [
  { to: "/", label: "Lista", match: "/" },
  { to: "/paneles", label: "Paneles", match: "/paneles" },
  { to: "/celebrar", label: "Celebrar", match: "/celebrar" },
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
  const reduced = useReducedMotion() === true;
  const viewTransitions =
    typeof document.startViewTransition === "function" && !reduced;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    setTokensHref(tokens);
  }, [tokens]);

  return (
    <main className="min-h-screen bg-background text-foreground font-sans p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold">App I</h1>
              <p className="text-sm text-muted-foreground">
                Motion · View Transitions · dotLottie · Rive · confetti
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
              {TOKEN_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <nav className="flex flex-wrap gap-2">
            {NAV.map((item) => {
              const active =
                item.match === "/"
                  ? pathname === "/" || pathname === ""
                  : pathname === item.match;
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
          </nav>

          <p className="font-mono text-xs text-muted-foreground">
            {pathname || "/"}
            {" · "}
            {reduced
              ? "movimiento reducido"
              : viewTransitions
                ? "view transitions"
                : "fallback Motion"}
          </p>
        </header>

        <Separator />

        <Screen pathname={pathname} reduced={reduced} native={viewTransitions} />
      </div>
    </main>
  );
}

function Screen({
  pathname,
  reduced,
  native,
}: {
  pathname: string;
  reduced: boolean;
  native: boolean;
}) {
  if (native || reduced) {
    return (
      <div className="vt-screen">
        <Outlet />
      </div>
    );
  }

  return (
    <motion.div
      key={pathname}
      className="vt-screen"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionFor(false)}
    >
      <Outlet />
    </motion.div>
  );
}

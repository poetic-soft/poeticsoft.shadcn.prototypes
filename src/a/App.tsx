import { useEffect, useState } from "react";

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

export default function App() {
  const [dark, setDark] = useState(false);
  const [tokens, setTokens] = useState("a-a");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    setTokensHref(tokens);
  }, [tokens]);

  return (
    <main className="min-h-screen bg-background text-foreground font-sans p-6">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold">App A</h1>
              <p className="text-sm text-muted-foreground">
                Tokens dinámicos (manual) + utilidades en main.css
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDark((v) => !v)}
              className="rounded-md border border-border bg-card px-4 py-2 text-sm text-card-foreground"
            >
              {dark ? "Light" : "Dark"}
            </button>
          </div>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Preset tokens</span>
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-foreground"
              value={tokens}
              onChange={(e) => setTokens(e.target.value)}
            >
              {TOKEN_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </header>

        <section className="flex flex-col gap-4 rounded-md border border-border bg-card p-6 text-card-foreground">
          <h2 className="text-lg font-semibold">Superficie card</h2>
          <p className="text-sm text-muted-foreground">
            Cambia el preset: solo se recarga el CSS de{" "}
            <code className="text-foreground">/prototipo/tokens/</code>. No hace
            falta rebuild.
          </p>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium" htmlFor="demo-email">
              Email
            </label>
            <input
              id="demo-email"
              type="email"
              placeholder="tu@email.com"
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Primary
            </button>
            <button
              type="button"
              className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            >
              Outline
            </button>
            <button
              type="button"
              className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground"
            >
              Destructive
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

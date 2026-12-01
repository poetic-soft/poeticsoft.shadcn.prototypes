import { useEffect, useState } from "react";
import { Button } from "@prototipos/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@prototipos/ui/components/dialog";
import { Input } from "@prototipos/ui/components/input";
import { Label } from "@prototipos/ui/components/label";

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
  const [tokens, setTokens] = useState("a-b");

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
              <h1 className="text-xl font-semibold">App C</h1>
              <p className="text-sm text-muted-foreground">
                @prototipos/ui — shadcn + Radix Dialog
              </p>
            </div>
            <Button variant="outline" onClick={() => setDark((v) => !v)}>
              {dark ? "Light" : "Dark"}
            </Button>
          </div>

          <div className="flex flex-col gap-2">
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
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Cuenta</CardTitle>
            <CardDescription>
              Componentes de{" "}
              <code>@prototipos/ui/components/…</code>. El Dialog usa Radix
              (foco, Esc, portal).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="tu@email.com" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" />
            </div>
          </CardContent>
          <CardFooter className="gap-3">
            <Button type="button">Continuar</Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="outline">
                  Más info
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Sobre App C</DialogTitle>
                  <DialogDescription>
                    Este modal es Radix Dialog envuelto al estilo shadcn. Prueba
                    Tab, Esc y el foco al cerrar. Los colores siguen el preset
                    de tokens activo.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button">Entendido</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

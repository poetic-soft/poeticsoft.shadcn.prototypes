import { useEffect, useMemo, useState } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@prototipos/ui/components/breadcrumb";
import { Button } from "@prototipos/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { Label } from "@prototipos/ui/components/label";
import { ScrollArea } from "@prototipos/ui/components/scroll-area";
import { Separator } from "@prototipos/ui/components/separator";
import { TreeNode } from "#components/tree-node";
import { TREE, collectIds } from "#lib/tree-data";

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
  const [selectedId, setSelectedId] = useState<string | null>("ds-button");
  const [path, setPath] = useState<string[]>([
    "Playmotiv",
    "Engineering",
    "Frontend",
    "Design system",
    "button.tsx",
  ]);
  const [checked, setChecked] = useState<Set<string>>(
    () => new Set(["ds-button", "app-e"]),
  );

  const allIds = useMemo(() => collectIds(TREE), []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    setTokensHref(tokens);
  }, [tokens]);

  function onSelect(id: string, nextPath: string[]) {
    setSelectedId(id);
    setPath(nextPath);
  }

  function onToggleCheck(id: string, value: boolean) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <main className="min-h-screen bg-background text-foreground font-sans p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold">App E</h1>
              <p className="text-sm text-muted-foreground">
                Árbol anidado solo con shadcn/Radix (Collapsible, Checkbox,
                DropdownMenu, Breadcrumb, ScrollArea, Badge, Card…)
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
        </header>

        <Card>
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>Explorador</CardTitle>
                <CardDescription>
                  Collapsible anidados · sin componentes custom de{" "}
                  <code>components/custom</code>
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setChecked(new Set(allIds))}
                >
                  Marcar todo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setChecked(new Set())}
                >
                  Limpiar
                </Button>
              </div>
            </div>

            <Separator />

            <Breadcrumb>
              <BreadcrumbList>
                {path.map((segment, i) => {
                  const isLast = i === path.length - 1;
                  return (
                    <BreadcrumbItem key={`${segment}-${i}`}>
                      {i > 0 ? <BreadcrumbSeparator /> : null}
                      {isLast ? (
                        <BreadcrumbPage>{segment}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href="#">{segment}</BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-[1fr_14rem]">
            <ScrollArea className="h-96 rounded-md border border-border">
              <div className="p-2">
                <TreeNode
                  node={TREE}
                  selectedId={selectedId}
                  checked={checked}
                  onSelect={onSelect}
                  onToggleCheck={onToggleCheck}
                />
              </div>
            </ScrollArea>

            <div className="flex flex-col gap-3 rounded-md border border-border p-4">
              <p className="text-sm font-medium">Selección</p>
              <Separator />
              <div className="space-y-1 text-sm">
                <p className="text-muted-foreground">Nodo activo</p>
                <p className="font-mono text-xs break-all">
                  {selectedId ?? "—"}
                </p>
              </div>
              <div className="space-y-1 text-sm">
                <p className="text-muted-foreground">Marcados</p>
                <p className="font-mono text-xs">
                  {checked.size} / {allIds.length}
                </p>
              </div>
              <ScrollArea className="h-40">
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {[...checked].sort().map((id) => (
                    <li key={id} className="font-mono">
                      {id}
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

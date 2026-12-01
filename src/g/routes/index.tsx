import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { Badge } from "@prototipos/ui/components/badge";
import type { ProgramBootstrap } from "../bootstrap/types";
import { clearBootstrapCache, listPrograms } from "../bootstrap/load";

export const Route = createFileRoute("/")({
  component: ProgramsPage,
});

function ProgramsPage() {
  const [programs, setPrograms] = useState<ProgramBootstrap[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    clearBootstrapCache();
    listPrograms()
      .then(setPrograms)
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Selector de programa</CardTitle>
        <CardDescription>
          Catálogo desde{" "}
          <code>bootstrap/programs.json</code> (fetch runtime). Cambia pack,
          tokens, léxico o nav en el JSON y recarga — sin{" "}
          <code>npm run build</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : programs === null ? (
          <p className="text-sm text-muted-foreground">Cargando bootstrap…</p>
        ) : (
          programs.map((p) => (
            <Link
              key={p.slug}
              to="/p/$program"
              params={{ program: p.slug }}
              className="flex flex-col gap-2 rounded-md border border-border px-4 py-3 hover:bg-accent sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="font-medium">{p.title}</div>
                <div className="text-sm text-foreground">{p.theme.tagline}</div>
                <div className="font-mono text-xs text-muted-foreground">
                  /p/{p.slug} · theme {p.theme.id} · nav{" "}
                  {[
                    p.theme.lexicon.home,
                    p.theme.lexicon.journey,
                    p.features.rankings === false
                      ? null
                      : p.theme.lexicon.rankings,
                  ]
                    .filter(Boolean)
                    .join(" / ")}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                <Badge variant="secondary">pack {p.packId}</Badge>
                <Badge variant="outline">tokens {p.tokens}</Badge>
                {p.features.rankings === false ? (
                  <Badge variant="destructive">sin rankings</Badge>
                ) : null}
              </div>
            </Link>
          ))
        )}
        <p className="text-sm text-muted-foreground">
          Entra en un programa: verás la franja <strong>Bootstrap JSON</strong>,
          nav con léxico (<code>Base</code>/<code>Meta</code>…) y tokens del
          JSON. Espacio tiene <code>features.rankings: false</code> → no aparece
          Clasificación. Edita{" "}
          <code>apps/g/bootstrap/programs.json</code> y recarga.
        </p>
      </CardContent>
    </Card>
  );
}

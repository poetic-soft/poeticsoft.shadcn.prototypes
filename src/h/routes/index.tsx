import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { programsListQuery } from "../api/queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(programsListQuery()),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Cargando programas (Query)…</p>
  ),
  component: ProgramsPage,
});

function ProgramsPage() {
  const { data, dataUpdatedAt, isFetching } = useSuspenseQuery(
    programsListQuery(),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Programas</CardTitle>
        <CardDescription>
          Lista vía <code>ensureQueryData</code> en el loader +{" "}
          <code>useSuspenseQuery</code>. Fuente:{" "}
          <code>/api/programs.json</code> (editar en{" "}
          <code>apps/h/api/</code> sin rebuild).
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="font-mono text-xs text-muted-foreground">
          cache updatedAt={new Date(dataUpdatedAt).toLocaleTimeString()} ·
          fetching={String(isFetching)}
        </p>
        {data.programs.map((p) => (
          <Link
            key={p.slug}
            to="/p/$program"
            params={{ program: p.slug }}
            className="flex items-center justify-between rounded-md border border-border px-4 py-3 hover:bg-accent"
          >
            <div>
              <div className="font-medium">{p.title}</div>
              <div className="text-sm text-muted-foreground">{p.summary}</div>
            </div>
            <Badge variant="secondary">{p.slug}</Badge>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

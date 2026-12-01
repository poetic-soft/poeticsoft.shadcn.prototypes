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
    <p className="text-sm text-muted-foreground">Cargando programas…</p>
  ),
  component: ProgramsPage,
});

function ProgramsPage() {
  const { data } = useSuspenseQuery(programsListQuery());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Entras en la casa</CardTitle>
        <CardDescription>
          La integración cuenta el oficio de quien entra. El estado general
          mira la casa entera: podios, listas y la clasificación de la cohorte.
          Los datos salen de <code>apps/j/api/</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {data.programs.map((program) => (
          <Link
            key={program.slug}
            to="/p/$program"
            params={{ program: program.slug }}
            className="flex items-center justify-between gap-4 rounded-md border border-border px-4 py-3 hover:bg-accent"
          >
            <div>
              <div className="font-medium">{program.title}</div>
              <div className="text-sm text-muted-foreground">
                {program.summary}
              </div>
            </div>
            <Badge variant="secondary">{program.slug}</Badge>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

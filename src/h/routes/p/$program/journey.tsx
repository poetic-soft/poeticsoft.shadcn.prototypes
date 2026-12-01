import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { programJourneyQuery } from "../../../api/queries";

export const Route = createFileRoute("/p/$program/journey")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programJourneyQuery(params.program)),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Cargando journey…</p>
  ),
  component: JourneyPage,
});

function JourneyPage() {
  const { program } = Route.useParams();
  const { data } = useSuspenseQuery(programJourneyQuery(program));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Journey</CardTitle>
        <CardDescription>
          Query key <code>["program", "{program}", "journey"]</code>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2 text-sm">
          {data.units.map((u) => (
            <li
              key={u.id}
              className="flex items-center justify-between rounded-md border border-border px-3 py-2"
            >
              <span className="font-medium">{u.title}</span>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">{u.progress}%</span>
                <Badge variant="outline">{u.status}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";

export const Route = createFileRoute("/p/$program/journey")({
  component: JourneyPage,
});

const UNITS = [
  { id: "marte", title: "Marte", progress: 100 },
  { id: "venus", title: "Venus", progress: 45 },
  { id: "jupiter", title: "Júpiter", progress: 0 },
] as const;

function JourneyPage() {
  const { program } = Route.useParams();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Journey</CardTitle>
          <Badge>ruta /p/{program}/journey</Badge>
        </div>
        <CardDescription>
          Segundo nivel: chunk del hijo; el layout del programa ya está cargado.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2 text-sm">
          {UNITS.map((unit) => (
            <li
              key={unit.id}
              className="flex items-center justify-between rounded-md border border-border px-3 py-2"
            >
              <span className="font-medium">{unit.title}</span>
              <span className="text-muted-foreground">{unit.progress}%</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

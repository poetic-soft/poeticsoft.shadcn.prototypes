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
import { programHomeQuery } from "../../../api/queries";

export const Route = createFileRoute("/p/$program/")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programHomeQuery(params.program)),
  component: HomePage,
});

function HomePage() {
  const { program } = Route.useParams();
  const { data } = useSuspenseQuery(programHomeQuery(program));

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{data.title}</CardTitle>
          <Badge>nivel {data.level}</Badge>
        </div>
        <CardDescription>
          Datos de <code>home.json</code> ya en cache del loader — sin waterfall
          al montar.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className="text-lg font-medium">{data.greeting}</p>
        <p className="text-muted-foreground">
          XP <strong className="text-foreground">{data.xp}</strong> · siguiente
          unidad <code>{data.nextUnit}</code>
        </p>
      </CardContent>
    </Card>
  );
}

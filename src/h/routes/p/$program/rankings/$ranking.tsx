import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import { Button } from "@prototipos/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@prototipos/ui/components/table";
import { queryKeys } from "../../../../api/keys";
import { programRankingQuery } from "../../../../api/queries";

export const Route = createFileRoute("/p/$program/rankings/$ranking")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(
      programRankingQuery(params.program, params.ranking),
    ),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Cargando ranking…</p>
  ),
  component: RankingPage,
});

function RankingPage() {
  const { program, ranking } = Route.useParams();
  const queryClient = useQueryClient();
  const { data, dataUpdatedAt, isFetching } = useSuspenseQuery(
    programRankingQuery(program, ranking),
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{data.title}</CardTitle>
            <Badge variant="outline">{data.rankingKey}</Badge>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={isFetching}
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: queryKeys.program.ranking(program, ranking),
              })
            }
          >
            {isFetching ? "Refrescando…" : "Invalidar / refetch"}
          </Button>
        </div>
        <CardDescription>
          <code>invalidateQueries</code> · updatedAt{" "}
          {new Date(dataUpdatedAt).toLocaleTimeString()} · API updatedAt{" "}
          {new Date(data.updatedAt).toLocaleString()}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">#</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead className="text-right">Puntos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.map((row) => (
              <TableRow
                key={row.rank}
                className={row.isMe ? "bg-primary/5" : undefined}
              >
                <TableCell className="font-medium">{row.rank}</TableCell>
                <TableCell>
                  {row.name}
                  {row.isMe ? (
                    <Badge className="ms-2" variant="secondary">
                      tú
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell className="text-right">{row.score}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="mt-3 text-xs text-muted-foreground">
          Prueba: edita{" "}
          <code>
            apps/h/api/programs/{program}/rankings/{ranking}.json
          </code>{" "}
          y pulsa invalidar.
        </p>
      </CardContent>
    </Card>
  );
}

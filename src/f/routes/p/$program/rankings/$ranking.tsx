import { createFileRoute } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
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

export const Route = createFileRoute("/p/$program/rankings/$ranking")({
  component: ProgramRankingPage,
});

const ROWS = [
  { rank: 1, name: "Ana", score: 980 },
  { rank: 2, name: "Luis", score: 910 },
  { rank: 3, name: "María", score: 870 },
] as const;

function ProgramRankingPage() {
  const { program, ranking } = Route.useParams();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Ranking</CardTitle>
          <Badge variant="outline">{ranking}</Badge>
          <Badge>ruta /p/{program}/rankings/{ranking}</Badge>
        </div>
        <CardDescription>
          Tercer nivel del árbol: params anidados + chunk propio (Table).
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
            {ROWS.map((row) => (
              <TableRow key={row.rank}>
                <TableCell className="font-medium">{row.rank}</TableCell>
                <TableCell>{row.name}</TableCell>
                <TableCell className="text-right">{row.score}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

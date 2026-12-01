import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";

export const Route = createFileRoute("/p/$program/")({
  component: ProgramHomePage,
});

function ProgramHomePage() {
  const { program } = Route.useParams();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Home del programa</CardTitle>
        <CardDescription>
          Hijo index de <code>/p/$program</code>. Chunk aparte del layout padre.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
        <p>
          Slug: <code className="text-foreground">{program}</code>
        </p>
        <ul className="list-inside list-disc space-y-1">
          <li>
            <Link
              to="/p/$program/journey"
              params={{ program }}
              className="text-primary underline-offset-4 hover:underline"
            >
              journey
            </Link>
          </li>
          <li>
            <Link
              to="/p/$program/rankings/$ranking"
              params={{ program, ranking: "general" }}
              className="text-primary underline-offset-4 hover:underline"
            >
              rankings/general
            </Link>
          </li>
        </ul>
        <p>
          En Network: al entrar al programa carga el layout; al cambiar de
          subruta solo el chunk del hijo.
        </p>
      </CardContent>
    </Card>
  );
}

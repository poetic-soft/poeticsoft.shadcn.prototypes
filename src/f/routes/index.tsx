import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Home</CardTitle>
        <CardDescription>
          Shell en <code>__root.tsx</code> (tokens + nav). Split plano + anidado
          por niveles de ruta.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
        <p>Nivel 1 (hermanos bajo root):</p>
        <ul className="list-inside list-disc space-y-1">
          <li>
            <Link to="/ranking" className="text-primary underline-offset-4 hover:underline">
              /ranking
            </Link>
          </li>
          <li>
            <Link to="/profile" className="text-primary underline-offset-4 hover:underline">
              /profile
            </Link>
          </li>
          <li>
            <Link to="/self-eval" className="text-primary underline-offset-4 hover:underline">
              /self-eval
            </Link>
          </li>
        </ul>
        <p>Niveles 2–3 (layout + hijos, espejo §4.2):</p>
        <ul className="list-inside list-disc space-y-1">
          <li>
            <Link
              to="/p/$program"
              params={{ program: "espacio" }}
              className="text-primary underline-offset-4 hover:underline"
            >
              /p/espacio
            </Link>{" "}
            → layout
          </li>
          <li>
            <Link
              to="/p/$program/journey"
              params={{ program: "espacio" }}
              className="text-primary underline-offset-4 hover:underline"
            >
              /p/espacio/journey
            </Link>
          </li>
          <li>
            <Link
              to="/p/$program/rankings/$ranking"
              params={{ program: "espacio", ranking: "general" }}
              className="text-primary underline-offset-4 hover:underline"
            >
              /p/espacio/rankings/general
            </Link>
          </li>
        </ul>
        <p>
          Tras el build, en <code>apps/f/assets/</code> verás chunks por ruta.
          En Network: al entrar al programa carga el layout; al cambiar de
          subruta solo el chunk del hijo.
        </p>
      </CardContent>
    </Card>
  );
}

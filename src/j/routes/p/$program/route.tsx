import { useQueryClient } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  createFileRoute,
  useRouterState,
} from "@tanstack/react-router";
import { Button } from "@prototipos/ui/components/button";
import { cn } from "@prototipos/ui/lib/utils";
import { queryKeys } from "../../../api/keys";
import { programHomeQuery } from "../../../api/queries";

export const Route = createFileRoute("/p/$program")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programHomeQuery(params.program)),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Abriendo el programa…</p>
  ),
  errorComponent: ({ error }) => (
    <p className="text-sm text-destructive">
      {error instanceof Error ? error.message : "No se pudo abrir el programa."}
    </p>
  ),
  component: ProgramShell,
});

const ITEMS = [
  { to: "/p/$program", label: "Inicio" },
  { to: "/p/$program/racha", label: "Racha" },
  { to: "/p/$program/insignias", label: "Insignias" },
  { to: "/p/$program/puntos", label: "Oficio" },
  { to: "/p/$program/rankings", label: "Ranking" },
] as const;

function ProgramShell() {
  const { program } = Route.useParams();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const queryClient = useQueryClient();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-2">
          {ITEMS.map((item) => {
            const href =
              item.to === "/p/$program"
                ? `/p/${program}`
                : `/p/${program}/${item.to.split("/").pop()}`;
            const active =
              item.to === "/p/$program"
                ? pathname === href || pathname === `${href}/`
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={item.label}
                to={item.to}
                params={{ program }}
                activeOptions={
                  item.to === "/p/$program" ? { exact: true } : undefined
                }
                className={cn(
                  "inline-flex h-8 items-center rounded-md border border-border px-2.5 text-sm",
                  active
                    ? "bg-secondary text-secondary-foreground border-transparent"
                    : "hover:bg-accent",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            queryClient.invalidateQueries({
              queryKey: queryKeys.program.all(program),
            })
          }
        >
          Recargar JSON
        </Button>
      </div>
      <Outlet />
    </div>
  );
}

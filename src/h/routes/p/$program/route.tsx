import {
  Link,
  Outlet,
  createFileRoute,
  useRouterState,
} from "@tanstack/react-router";
import { cn } from "@prototipos/ui/lib/utils";
import { programHomeQuery } from "../../../api/queries";

export const Route = createFileRoute("/p/$program")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programHomeQuery(params.program)),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">
      Prefetch home del programa…
    </p>
  ),
  component: ProgramShell,
});

function ProgramShell() {
  const { program } = Route.useParams();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const items: {
    to: "/p/$program" | "/p/$program/journey" | "/p/$program/rankings/$ranking";
    label: string;
    end?: boolean;
    ranking?: string;
  }[] = [
    { to: "/p/$program", label: "Home", end: true },
    { to: "/p/$program/journey", label: "Journey" },
    {
      to: "/p/$program/rankings/$ranking",
      label: "Rankings",
      ranking: "general",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <nav className="flex flex-wrap gap-2">
        {items.map((item) => {
          const href =
            item.to === "/p/$program"
              ? `/p/${program}`
              : item.to === "/p/$program/journey"
                ? `/p/${program}/journey`
                : `/p/${program}/rankings/${item.ranking}`;
          const active = item.end
            ? pathname === href || pathname === `${href}/`
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={item.label}
              to={item.to}
              params={
                item.ranking
                  ? { program, ranking: item.ranking }
                  : { program }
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
      <Outlet />
    </div>
  );
}

import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import { Separator } from "@prototipos/ui/components/separator";
import { cn } from "@prototipos/ui/lib/utils";

export const Route = createFileRoute("/p/$program")({
  component: ProgramLayout,
});

function ProgramLayout() {
  const { program } = Route.useParams();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const base = `/p/${program}`;

  const items: {
    to: "/p/$program" | "/p/$program/journey" | "/p/$program/rankings/$ranking";
    params: { program: string; ranking?: string };
    label: string;
    end?: boolean;
  }[] = [
    { to: "/p/$program", params: { program }, label: "Home", end: true },
    {
      to: "/p/$program/journey",
      params: { program },
      label: "Journey",
    },
    {
      to: "/p/$program/rankings/$ranking",
      params: { program, ranking: "general" },
      label: "Rankings",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">Programa</h2>
        <Badge variant="secondary">{program}</Badge>
        <span className="font-mono text-xs text-muted-foreground">
          layout /p/$program · chunk propio + Outlet
        </span>
      </div>

      <nav className="flex flex-wrap gap-2">
        {items.map((item) => {
          const href =
            item.to === "/p/$program"
              ? base
              : item.to === "/p/$program/journey"
                ? `${base}/journey`
                : `${base}/rankings/${item.params.ranking ?? "general"}`;
          const active = item.end
            ? pathname === href || pathname === `${href}/`
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={item.label}
              to={item.to}
              params={item.params}
              className={cn(
                "inline-flex h-8 items-center rounded-md border border-border px-2.5 text-sm transition-colors",
                active
                  ? "bg-secondary text-secondary-foreground border-transparent"
                  : "bg-background hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Separator />

      <Outlet />
    </div>
  );
}

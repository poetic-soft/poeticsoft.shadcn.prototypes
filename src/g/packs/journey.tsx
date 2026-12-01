import { Link } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { cn } from "@prototipos/ui/lib/utils";
import type { ExperiencePack } from "./types";
import { RANKING_ROWS, UNITS } from "./shared-data";

const JourneyLayout: ExperiencePack["Layout"] = ({
  programSlug,
  programTitle,
  nav,
  children,
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-[11rem_1fr]">
      <aside className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Pack journey
          </span>
          <h2 className="text-base font-semibold leading-tight">
            {programTitle}
          </h2>
          <span className="font-mono text-[10px] text-muted-foreground">
            chunk packs/journey
          </span>
        </div>
        <nav className="flex flex-col gap-1">
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              params={{
                program: programSlug,
                ...(item.params?.ranking
                  ? { ranking: item.params.ranking }
                  : {}),
              }}
              activeOptions={{ exact: Boolean(item.end) }}
              className={cn(
                "rounded-md px-2 py-1.5 text-sm",
                "[&.active]:bg-primary [&.active]:text-primary-foreground",
                "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
};

const Home: ExperiencePack["screens"]["Home"] = ({
  programSlug,
  programTitle,
  tagline,
  themeId,
}) => (
  <Card className="border-primary/30">
    <CardHeader>
      <CardTitle>Home · Journey</CardTitle>
      <CardDescription>
        Misma ruta <code>/p/$program</code>; pack distinto + JSON de tema.
      </CardDescription>
    </CardHeader>
    <CardContent className="text-sm text-muted-foreground space-y-2">
      <p>
        <strong className="text-foreground">{programTitle}</strong> (
        <code>{programSlug}</code>).
      </p>
      {tagline ? (
        <p className="text-foreground text-base font-medium">{tagline}</p>
      ) : null}
      {themeId ? (
        <p>
          theme.id: <code>{themeId}</code>
        </p>
      ) : null}
      <p>Chrome: sidebar. Ranking: podium. Un solo pack descargado.</p>
    </CardContent>
  </Card>
);

const JourneyScreen: ExperiencePack["screens"]["Journey"] = ({
  programSlug,
}) => (
  <Card className="border-primary/30">
    <CardHeader>
      <CardTitle>Recorrido · Journey</CardTitle>
      <CardDescription>
        Hitos en columna · <code>{programSlug}</code>
      </CardDescription>
    </CardHeader>
    <CardContent>
      <ol className="relative ms-3 flex flex-col gap-4 border-s border-border ps-4 text-sm">
        {UNITS.map((u) => (
          <li key={u.id} className="relative">
            <span className="absolute -start-[1.33rem] top-1 size-2.5 rounded-full bg-primary" />
            <div className="font-medium">{u.title}</div>
            <div className="text-muted-foreground">{u.progress}% completado</div>
          </li>
        ))}
      </ol>
    </CardContent>
  </Card>
);

const Rankings: ExperiencePack["screens"]["Rankings"] = ({
  programSlug,
  rankingKey,
}) => (
  <Card className="border-primary/30">
    <CardHeader>
      <div className="flex flex-wrap items-center gap-2">
        <CardTitle>Podio · Journey</CardTitle>
        <Badge>{rankingKey}</Badge>
      </div>
      <CardDescription>
        variant=podium · <code>{programSlug}</code>
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="grid gap-3 sm:grid-cols-3">
        {RANKING_ROWS.map((row) => (
          <div
            key={row.rank}
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg border border-border p-4",
              row.rank === 1 && "border-primary bg-primary/5 sm:-translate-y-2",
            )}
          >
            <span className="text-2xl font-semibold">#{row.rank}</span>
            <span className="font-medium">{row.name}</span>
            <span className="text-sm text-muted-foreground">{row.score} pts</span>
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

const journeyPack: ExperiencePack = {
  id: "journey",
  label: "Journey",
  Layout: JourneyLayout,
  screens: { Home, Journey: JourneyScreen, Rankings },
  widgetVariants: { ranking: "podium" },
};

export default journeyPack;

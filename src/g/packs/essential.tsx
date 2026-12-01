import { Link } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { Separator } from "@prototipos/ui/components/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@prototipos/ui/components/table";
import { cn } from "@prototipos/ui/lib/utils";
import type { ExperiencePack } from "./types";
import { RANKING_ROWS, UNITS } from "./shared-data";

const EssentialLayout: ExperiencePack["Layout"] = ({
  programSlug,
  programTitle,
  nav,
  children,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">{programTitle}</h2>
        <Badge variant="secondary">pack essential</Badge>
        <span className="font-mono text-xs text-muted-foreground">
          chrome simple · chunk packs/essential
        </span>
      </div>
      <nav className="flex flex-wrap gap-2">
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
              "inline-flex h-8 items-center rounded-md border border-border px-2.5 text-sm",
              "[&.active]:bg-secondary [&.active]:text-secondary-foreground [&.active]:border-transparent",
              "hover:bg-accent hover:text-accent-foreground",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Separator />
      {children}
    </div>
  );
};

const Home: ExperiencePack["screens"]["Home"] = ({
  programSlug,
  programTitle,
  tagline,
  themeId,
}) => (
  <Card>
    <CardHeader>
      <CardTitle>Home · Essential</CardTitle>
      <CardDescription>
        Pack = código. Tagline / léxico / tokens vienen del JSON bootstrap.
      </CardDescription>
    </CardHeader>
    <CardContent className="text-sm text-muted-foreground space-y-2">
      <p>
        Programa <strong className="text-foreground">{programTitle}</strong> (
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
      <p>Variante ranking: table. Layout: cabecera + nav horizontal.</p>
    </CardContent>
  </Card>
);

const Journey: ExperiencePack["screens"]["Journey"] = ({ programSlug }) => (
  <Card>
    <CardHeader>
      <CardTitle>Journey · Essential</CardTitle>
      <CardDescription>
        Lista compacta · <code>{programSlug}</code>
      </CardDescription>
    </CardHeader>
    <CardContent>
      <ul className="flex flex-col gap-2 text-sm">
        {UNITS.map((u) => (
          <li
            key={u.id}
            className="flex items-center justify-between rounded-md border border-border px-3 py-2"
          >
            <span className="font-medium">{u.title}</span>
            <span className="text-muted-foreground">{u.progress}%</span>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
);

const Rankings: ExperiencePack["screens"]["Rankings"] = ({
  programSlug,
  rankingKey,
}) => (
  <Card>
    <CardHeader>
      <div className="flex flex-wrap items-center gap-2">
        <CardTitle>Rankings · Essential</CardTitle>
        <Badge variant="outline">{rankingKey}</Badge>
      </div>
      <CardDescription>
        variant=table · <code>{programSlug}</code>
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
          {RANKING_ROWS.map((row) => (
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

const essentialPack: ExperiencePack = {
  id: "essential",
  label: "Essential",
  Layout: EssentialLayout,
  screens: { Home, Journey, Rankings },
  widgetVariants: { ranking: "table" },
};

export default essentialPack;

import { Badge } from "@prototipos/ui/components/badge";
import type { ProgramBootstrap } from "./types";
import { resolveNav } from "./load";

/** Deja visible qué vino del JSON (no del pack). */
export function ConfigStrip({ program }: { program: ProgramBootstrap }) {
  const navLabels = resolveNav(program)
    .map((n) => n.label)
    .join(" · ");

  return (
    <div className="rounded-md border border-dashed border-border bg-muted/50 px-3 py-2 text-xs space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-foreground">Bootstrap JSON</span>
        <Badge variant="outline">packId={program.packId}</Badge>
        <Badge variant="outline">tokens={program.tokens}</Badge>
        <Badge variant="outline">theme={program.theme.id}</Badge>
      </div>
      <p className="text-muted-foreground">
        tagline: <span className="text-foreground">{program.theme.tagline}</span>
      </p>
      <p className="text-muted-foreground">
        nav (léxico): <span className="text-foreground">{navLabels || "—"}</span>
      </p>
      <p className="font-mono text-[10px] text-muted-foreground">
        features.journey={String(program.features.journey !== false)} ·
        features.rankings={String(program.features.rankings !== false)}
      </p>
    </div>
  );
}

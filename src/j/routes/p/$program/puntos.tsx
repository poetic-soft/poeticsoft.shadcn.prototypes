import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PointsAwards } from "@prototipos/ui/components/points-awards";
import { PointsBadge } from "@prototipos/ui/components/points-badge";
import { PointsBoost } from "@prototipos/ui/components/points-boost";
import { PointsChart } from "@prototipos/ui/components/points-chart";
import { PointsLevelsList } from "@prototipos/ui/components/points-levels-list";
import { PointsLevelsTimeline } from "@prototipos/ui/components/points-levels-timeline";
import { programPuntosQuery } from "../../../api/queries";
import { ScreenIntro } from "../../../components/screen-intro";
import {
  formatAwardDate,
  formatOficio,
  formatRemaining,
  puntosHref,
} from "../../../lib/copy";

export const Route = createFileRoute("/p/$program/puntos")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programPuntosQuery(params.program)),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Cargando el oficio…</p>
  ),
  component: PuntosPage,
});

function PuntosPage() {
  const { program } = Route.useParams();
  const { data } = useSuspenseQuery(programPuntosQuery(program));

  return (
    <div className="flex flex-col gap-6">
      <ScreenIntro kicker={data.kicker} title={data.title} intro={data.intro} />

      <PointsBadge
        name={data.pointsName}
        total={data.pointsTotal}
        size="lg"
        formatValue={formatOficio}
      />

      <PointsBoost
        boost={data.boost}
        cta={{ text: data.boostCta, link: puntosHref(program) }}
        endedLabel="Terminado"
        formatRemaining={formatRemaining}
      />

      <PointsChart
        title={data.chartTitle}
        data={data.chart}
        levels={data.levels}
        yAxisLabel="Oficio"
        totalLabel="Oficio"
        headerRight={
          <span className="text-sm text-muted-foreground">
            {formatOficio(data.pointsTotal)}
          </span>
        }
      />

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">{data.listIntro}</h3>
        <PointsLevelsList
          levels={data.levelList}
          currentPoints={data.pointsTotal}
          showProgressBar
          currentLevelLabel={data.currentLevelLabel}
          formatPoints={formatOficio}
          summary={({ format, currentPoints, pointsUntilNext, nextLevelName }) => (
            <>
              <span className="font-semibold">{format(currentPoints)}</span> de
              oficio. Faltan{" "}
              <span className="font-semibold">{format(pointsUntilNext)}</span>{" "}
              para <span className="font-semibold">{nextLevelName}</span>
            </>
          )}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">{data.timelineIntro}</h3>
        <PointsLevelsTimeline
          levels={data.levelTimeline}
          currentPoints={data.pointsTotal}
          currentLevelLabel={data.currentLevelLabel}
          formatPoints={formatOficio}
          pointsSuffix="oficio"
        />
      </section>

      <PointsAwards
        awards={data.awards}
        formatDate={formatAwardDate}
        formatTotalPoints={(value) => `${formatOficio(value)} oficio`}
        formatAwardedPoints={(value) =>
          value > 0 ? `+${formatOficio(value)}` : formatOficio(value)
        }
      />
    </div>
  );
}

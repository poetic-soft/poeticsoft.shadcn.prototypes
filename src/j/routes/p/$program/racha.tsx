import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StreakBadge } from "@prototipos/ui/components/streak-badge";
import { StreakCalendar } from "@prototipos/ui/components/streak-calendar";
import { StreakCard } from "@prototipos/ui/components/streak-card";
import { programRachaQuery } from "../../../api/queries";
import { ScreenIntro } from "../../../components/screen-intro";
import { LOCALE, WEEKDAYS } from "../../../lib/copy";

export const Route = createFileRoute("/p/$program/racha")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programRachaQuery(params.program)),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Cargando la racha…</p>
  ),
  component: RachaPage,
});

function localDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year ?? 2026, (month ?? 1) - 1, day ?? 1);
}

function RachaPage() {
  const { program } = Route.useParams();
  const { data } = useSuspenseQuery(programRachaQuery(program));
  const referenceDate = localDate(data.referenceDate);
  const month = localDate(`${data.month}-01`);

  return (
    <div className="flex flex-col gap-6">
      <ScreenIntro kicker={data.kicker} title={data.title} intro={data.intro} />

      <div className="flex justify-center">
        <StreakBadge
          length={data.badge.length}
          frequency="daily"
          unit="día"
          unitPlural="días"
          subtitle={data.badge.subtitle}
        />
      </div>

      <StreakCard
        title={data.card.title}
        streak={data.streak}
        currentStreak={data.card.currentStreak}
        longestStreak={data.card.longestStreak}
        total={data.card.total}
        actionLabel={data.card.actionLabel}
        howItWorksTitle={data.card.howItWorksTitle}
        howItWorksItems={data.card.howItWorksItems}
        unitLabel="días"
        longestLabel="Racha más larga"
        totalLabel="Piezas"
        locale={LOCALE}
      />

      <section className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">{data.monthTitle}</h3>
          <StreakCalendar
            streak={data.streak}
            view="month"
            month={month}
            referenceDate={referenceDate}
            startOfWeek={1}
            weekdayLabels={WEEKDAYS}
            locale={LOCALE}
            showFreezes
          />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <h3 className="text-sm font-medium">{data.yearTitle}</h3>
          <div className="overflow-x-auto">
            <StreakCalendar
              streak={data.streak}
              view="year"
              referenceDate={referenceDate}
              startOfWeek={1}
              locale={LOCALE}
              showFreezes
              yearSummary="Últimos 365 días"
              formatYearEnding={(date) =>
                `Hasta el ${date.toLocaleDateString(LOCALE, {
                  day: "numeric",
                  month: "long",
                })}`
              }
              className="max-w-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

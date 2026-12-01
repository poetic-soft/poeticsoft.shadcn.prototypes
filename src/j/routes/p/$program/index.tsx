import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MilestoneCard } from "@prototipos/ui/components/milestone-card";
import { PointsBadge } from "@prototipos/ui/components/points-badge";
import { PointsBoost } from "@prototipos/ui/components/points-boost";
import { StreakBadge } from "@prototipos/ui/components/streak-badge";
import { StreakCard } from "@prototipos/ui/components/streak-card";
import type { ProgramHome } from "../../../api/types";
import { programHomeQuery } from "../../../api/queries";
import { ScreenIntro } from "../../../components/screen-intro";
import { StatusBoards } from "../../../components/status-boards";
import {
  LOCALE,
  formatOficio,
  formatRemaining,
  puntosHref,
  rarityLabel,
} from "../../../lib/copy";

export const Route = createFileRoute("/p/$program/")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programHomeQuery(params.program)),
  component: HomePage,
});

function HomePage() {
  const { program } = Route.useParams();
  const { data } = useSuspenseQuery(programHomeQuery(program));
  if (data.focus === "status") {
    return (
      <div className="flex flex-col gap-6">
        <ScreenIntro kicker={data.kicker} title={data.title} intro={data.intro} />
        <StatusBoards boards={data.boards} currentUserId={data.currentUserId} />
      </div>
    );
  }

  return <StoryHome program={program} data={data} />;
}

function StoryHome({
  program,
  data,
}: {
  program: string;
  data: Extract<ProgramHome, { focus?: "story" }>;
}) {
  const navigate = useNavigate();
  const highlighted = data.highlightedIds
    .map((id) => data.milestones.find((item) => item.id === id))
    .filter((item) => item != null);

  return (
    <div className="flex flex-col gap-6">
      <ScreenIntro kicker={data.kicker} title={data.title} intro={data.intro} />

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <PointsBadge
          name={data.pointsName}
          total={data.pointsTotal}
          formatValue={formatOficio}
        />
        <StreakBadge
          length={data.streakLength}
          frequency="daily"
          unit="día"
          unitPlural="días"
          subtitle={data.streakSubtitle}
          size="sm"
        />
      </div>

      <PointsBoost
        boost={data.boost}
        cta={{ text: data.boostCta, link: puntosHref(program) }}
        endedLabel="Terminado"
        formatRemaining={formatRemaining}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <StreakCard
          title={data.streakTitle}
          streak={data.streak}
          currentStreak={data.currentStreak}
          longestStreak={data.longestStreak}
          total={data.streakTotal}
          actionLabel={data.streakAction}
          onActionClick={() =>
            navigate({ to: "/p/$program/racha", params: { program } })
          }
          howItWorksTitle={data.howItWorksTitle}
          howItWorksItems={data.howItWorksItems}
          defaultHowItWorksOpen
          unitLabel="días"
          longestLabel="Racha más larga"
          totalLabel="Piezas"
          locale={LOCALE}
        />
        <MilestoneCard
          milestones={data.milestones}
          highlightedMilestones={highlighted}
          unlockedLabel={data.unlockedLabel}
          listTitle={data.listTitle}
          seeAllLabel={data.seeAllLabel}
          rarityLabel={rarityLabel}
          onSeeAll={() =>
            navigate({ to: "/p/$program/insignias", params: { program } })
          }
        />
      </div>
    </div>
  );
}

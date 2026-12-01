import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LeaderboardCard } from "@prototipos/ui/components/leaderboard-card";
import { programRankingsQuery } from "../../../api/queries";
import { ScreenIntro } from "../../../components/screen-intro";
import { StatusBoards } from "../../../components/status-boards";
import { LOCALE } from "../../../lib/copy";

export const Route = createFileRoute("/p/$program/rankings")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programRankingsQuery(params.program)),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Cargando el ranking…</p>
  ),
  component: RankingsPage,
});

function RankingsPage() {
  const { program } = Route.useParams();
  const { data } = useSuspenseQuery(programRankingsQuery(program));
  const [runId, setRunId] = useState(data.selectedRunId);
  const run =
    data.runs.find((item) => item.id === runId) ?? data.runs[0];

  if (!run) {
    return <p className="text-sm text-muted-foreground">Sin ranking.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <ScreenIntro kicker={data.kicker} title={data.title} intro={data.intro} />
      <LeaderboardCard
        title={run.title}
        fromDate={run.fromDate}
        toDate={run.toDate}
        podiumRankings={run.podium}
        rankings={run.rankings}
        currentUserId={data.currentUserId}
        runOptions={data.runs.map((item) => ({
          id: item.id,
          label: item.label,
        }))}
        selectedRunId={run.id}
        onRunChange={setRunId}
        locale={LOCALE}
      />
      {data.boards && data.boards.length > 0 ? (
        <StatusBoards
          boards={data.boards}
          currentUserId={data.currentUserId}
        />
      ) : null}
    </div>
  );
}

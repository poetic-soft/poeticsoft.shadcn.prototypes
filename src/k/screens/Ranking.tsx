import { useLoaderData } from "@tanstack/react-router";
import { LeaderboardPodium } from "@prototipos/ui/components/leaderboard-podium";
import { LeaderboardRankings } from "@prototipos/ui/components/leaderboard-rankings";
import { ScreenTitle } from "../components/ScreenTitle";
import type { RankingData } from "../content/types";

export default function Ranking() {
  const data = useLoaderData({ strict: false }) as RankingData;
  const podium = data.rows.filter((row) => row.rank <= 3);

  return (
    <div>
      <ScreenTitle title={data.title} description={data.description} />
      <LeaderboardPodium rankings={podium} showValue className="mb-6" />
      <LeaderboardRankings
        rankings={data.rows}
        currentUserId={data.currentUserId}
        showPagination={false}
      />
    </div>
  );
}

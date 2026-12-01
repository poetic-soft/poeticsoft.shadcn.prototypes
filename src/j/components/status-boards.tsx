import { LeaderboardCard } from "@prototipos/ui/components/leaderboard-card";
import { LeaderboardPodium } from "@prototipos/ui/components/leaderboard-podium";
import { LeaderboardRankings } from "@prototipos/ui/components/leaderboard-rankings";
import { cn } from "@prototipos/ui/lib/utils";
import type { StatusBoard } from "../api/types";
import { LOCALE } from "../lib/copy";

type Block =
  | { kind: "podiums"; items: StatusBoard[] }
  | { kind: "board"; item: StatusBoard };

function blocksOf(boards: StatusBoard[]): Block[] {
  const blocks: Block[] = [];
  let podiums: StatusBoard[] = [];
  const flush = () => {
    if (podiums.length === 0) return;
    blocks.push({ kind: "podiums", items: podiums });
    podiums = [];
  };
  for (const board of boards) {
    if (board.kind === "podium") {
      podiums.push(board);
      continue;
    }
    flush();
    blocks.push({ kind: "board", item: board });
  }
  flush();
  return blocks;
}

function BoardHeading({ board }: { board: StatusBoard }) {
  return (
    <div className="mb-4 space-y-1">
      <h3 className="text-base font-semibold">{board.title}</h3>
      {board.caption ? (
        <p className="text-sm text-muted-foreground">{board.caption}</p>
      ) : null}
    </div>
  );
}

function PodiumBoard({ board }: { board: StatusBoard }) {
  return (
    <section className="rounded-2xl border bg-card p-4">
      <BoardHeading board={board} />
      <LeaderboardPodium
        rankings={board.rankings}
        size={board.podiumSize ?? "default"}
        medalStyle={board.medalStyle ?? "classic"}
        showValue
      />
    </section>
  );
}

export function StatusBoards({
  boards,
  currentUserId,
}: {
  boards: StatusBoard[];
  currentUserId: string;
}) {
  return (
    <div className="flex flex-col gap-6">
      {blocksOf(boards).map((block) => {
        if (block.kind === "podiums") {
          return (
            <div
              key={block.items.map((item) => item.id).join("-")}
              className={cn(
                "grid gap-4",
                block.items.length >= 3 && "sm:grid-cols-3",
                block.items.length === 2 && "sm:grid-cols-2",
              )}
            >
              {block.items.map((board) => (
                <PodiumBoard key={board.id} board={board} />
              ))}
            </div>
          );
        }

        const board = block.item;
        if (board.kind === "card") {
          return (
            <div key={board.id} className="flex flex-col gap-2">
              {board.caption ? (
                <p className="text-sm text-muted-foreground">{board.caption}</p>
              ) : null}
            <LeaderboardCard
              title={board.title}
              fromDate={board.fromDate ?? ""}
              toDate={board.toDate ?? ""}
              podiumRankings={board.podium ?? board.rankings.slice(0, 3)}
              rankings={board.rankings}
              currentUserId={currentUserId}
              locale={LOCALE}
            />
            </div>
          );
        }

        return (
          <section key={board.id} className="rounded-2xl border bg-card p-4">
            <BoardHeading board={board} />
            <LeaderboardRankings
              rankings={board.rankings}
              currentUserId={currentUserId}
              showPagination={board.showPagination ?? false}
              defaultPageSize={10}
            />
          </section>
        );
      })}
    </div>
  );
}

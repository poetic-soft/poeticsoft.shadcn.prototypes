import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@prototipos/ui/components/button";
import { MilestoneBadge } from "@prototipos/ui/components/milestone-badge";
import { MilestoneGrid } from "@prototipos/ui/components/milestone-grid";
import { MilestoneList } from "@prototipos/ui/components/milestone-list";
import { MilestoneUnlocked } from "@prototipos/ui/components/milestone-unlocked";
import { programInsigniasQuery } from "../../../api/queries";
import { ScreenIntro } from "../../../components/screen-intro";
import { formatEarned, rarityLabel } from "../../../lib/copy";

export const Route = createFileRoute("/p/$program/insignias")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(programInsigniasQuery(params.program)),
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">Cargando insignias…</p>
  ),
  component: InsigniasPage,
});

function InsigniasPage() {
  const { program } = Route.useParams();
  const { data } = useSuspenseQuery(programInsigniasQuery(program));
  const [openId, setOpenId] = useState<string | null>(null);
  const open = data.milestones.find((item) => item.id === openId) ?? null;
  const samples = [
    data.milestones.find((item) => item.achievedAt == null),
    data.milestones.find((item) => typeof item.progress === "number"),
    data.milestones.find((item) => item.achievedAt && item.progress == null),
  ].filter((item) => item != null);

  return (
    <div className="flex flex-col gap-6">
      <ScreenIntro kicker={data.kicker} title={data.title} intro={data.intro} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-medium">{data.samplesTitle}</h3>
        <Button onClick={() => setOpenId(data.celebrationId)}>
          {data.celebrateLabel}
        </Button>
      </div>

      <div className="flex flex-wrap items-end justify-center gap-4">
        {samples.map((milestone, index) => (
          <MilestoneBadge
            key={milestone.id}
            milestone={milestone}
            badgeSize={index === 0 ? "sm" : index === 1 ? "default" : "lg"}
            rarityLabel={rarityLabel}
            onMilestoneClick={(item) => {
              if (item.achievedAt) setOpenId(item.id);
            }}
          />
        ))}
      </div>

      <MilestoneGrid
        milestones={data.milestones}
        columns="auto"
        badgeSize="default"
        rarityLabel={rarityLabel}
        onMilestoneClick={(item) => {
          if (item.achievedAt) setOpenId(item.id);
        }}
      />

      <MilestoneList
        milestones={data.milestones}
        badgeSize="sm"
        onMilestoneClick={(item) => {
          if (item.achievedAt) setOpenId(item.id);
        }}
      />

      <MilestoneUnlocked
        milestone={{
          id: open?.id ?? data.celebrationId,
          name: open?.name ?? "",
          description: open?.description,
          trigger: open?.trigger,
          unlockedAt: open?.achievedAt ?? undefined,
        }}
        open={open != null}
        onOpenChange={(next) => {
          if (!next) setOpenId(null);
        }}
        confirmLabel={data.confirmLabel}
        secondaryActionLabel={data.shareLabel}
        onSecondaryActionClick={() => setOpenId(null)}
        formatEarned={formatEarned}
      />
    </div>
  );
}

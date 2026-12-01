import { createFileRoute } from "@tanstack/react-router";
import { usePackContext } from "../../../../pack/PackContext";

export const Route = createFileRoute("/p/$program/rankings/$ranking")({
  component: RankingsRoute,
});

function RankingsRoute() {
  const { ranking } = Route.useParams();
  const { pack, program } = usePackContext();
  const Rankings = pack.screens.Rankings;
  return <Rankings programSlug={program.slug} rankingKey={ranking} />;
}

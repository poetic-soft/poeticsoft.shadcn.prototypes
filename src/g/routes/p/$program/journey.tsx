import { createFileRoute } from "@tanstack/react-router";
import { usePackContext } from "../../../pack/PackContext";

export const Route = createFileRoute("/p/$program/journey")({
  component: JourneyRoute,
});

function JourneyRoute() {
  const { pack, program } = usePackContext();
  const Journey = pack.screens.Journey;
  return <Journey programSlug={program.slug} />;
}

import { createFileRoute } from "@tanstack/react-router";
import { usePackContext } from "../../../pack/PackContext";

export const Route = createFileRoute("/p/$program/")({
  component: ProgramHomeRoute,
});

function ProgramHomeRoute() {
  const { pack, program } = usePackContext();
  const Home = pack.screens.Home;
  return (
    <Home
      programSlug={program.slug}
      programTitle={program.title}
      tagline={program.theme.tagline}
      themeId={program.theme.id}
    />
  );
}

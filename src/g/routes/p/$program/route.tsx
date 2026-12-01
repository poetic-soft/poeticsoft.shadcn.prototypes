import { useEffect } from "react";
import { Outlet, createFileRoute, notFound } from "@tanstack/react-router";
import { ConfigStrip } from "../../../bootstrap/ConfigStrip";
import {
  applyTokensPreset,
  getProgramBootstrap,
  resolveNav,
} from "../../../bootstrap/load";
import { PackProvider } from "../../../pack/PackContext";
import { loadPack } from "../../../packs/registry";

export const Route = createFileRoute("/p/$program")({
  loader: async ({ params }) => {
    const program = await getProgramBootstrap(params.program);
    if (!program) throw notFound();
    const pack = await loadPack(program.packId);
    return { program, pack };
  },
  pendingComponent: () => (
    <p className="text-sm text-muted-foreground">
      Cargando bootstrap + pack…
    </p>
  ),
  component: ProgramLayout,
});

function ProgramLayout() {
  const { program, pack } = Route.useLoaderData();
  const Layout = pack.Layout;
  const nav = resolveNav(program);

  useEffect(() => {
    applyTokensPreset(program.tokens);
  }, [program.tokens]);

  return (
    <PackProvider value={{ pack, program }}>
      <div className="flex flex-col gap-4">
        <ConfigStrip program={program} />
        <Layout
          programSlug={program.slug}
          programTitle={program.title}
          nav={nav}
        >
          <Outlet />
        </Layout>
      </div>
    </PackProvider>
  );
}

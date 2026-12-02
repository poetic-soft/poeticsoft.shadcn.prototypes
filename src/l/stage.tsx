import { lazy, Suspense, useState } from "react";
import { Button } from "@prototipos/ui/components/button";
import { CloudsA } from "@prototipos/ui/components/custom/clouds-a";
import { NetA } from "@prototipos/ui/components/custom/net-a";
import { ViaA } from "@prototipos/ui/components/custom/via-a";

const CloudsB = lazy(() =>
  import("@prototipos/ui/components/custom/clouds-b").then((mod) => ({
    default: mod.CloudsB,
  })),
);

const ViaB = lazy(() =>
  import("@prototipos/ui/components/custom/via-b").then((mod) => ({
    default: mod.ViaB,
  })),
);

const EFFECTS = [
  { id: "clouds-a", label: "clouds-a", Component: CloudsA },
  { id: "clouds-b", label: "clouds-b", Component: CloudsB },
  { id: "net-a", label: "net-a", Component: NetA },
  { id: "via-a", label: "via-a", Component: ViaA },
  { id: "via-b", label: "via-b", Component: ViaB },
] as const;

type EffectId = (typeof EFFECTS)[number]["id"];

function readEffect(): EffectId {
  const value = new URLSearchParams(window.location.search).get("efecto");
  const found = EFFECTS.find((effect) => effect.id === value);
  return found ? found.id : "clouds-a";
}

export function Stage() {
  const [id, setId] = useState<EffectId>(readEffect);
  const current = EFFECTS.find((effect) => effect.id === id) ?? EFFECTS[0];
  const Effect = current.Component;

  function choose(next: EffectId) {
    const url = new URL(window.location.href);
    url.searchParams.set("efecto", next);
    window.history.replaceState(null, "", url);
    setId(next);
  }

  return (
    <>
      <Suspense fallback={null}>
        <Effect key={id} className="fixed inset-0" />
      </Suspense>
      <nav className="fixed bottom-4 left-1/2 z-10 flex max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap justify-center gap-2">
        {EFFECTS.map((effect) => (
          <Button
            key={effect.id}
            type="button"
            size="sm"
            variant={effect.id === id ? "default" : "outline"}
            onClick={() => choose(effect.id)}
          >
            {effect.label}
          </Button>
        ))}
      </nav>
    </>
  );
}

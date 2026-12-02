import { useState } from "react";
import { Button } from "@prototipos/ui/components/button";
import { ZdogA } from "@prototipos/ui/components/custom/zdog-a";
import { ZdogB } from "@prototipos/ui/components/custom/zdog-b";

const MODELS = [
  { id: "zdog-b", label: "zdog-b", Component: ZdogB },
  { id: "zdog-a", label: "zdog-a", Component: ZdogA },
] as const;

type ModelId = (typeof MODELS)[number]["id"];

function readModel(): ModelId {
  const value = new URLSearchParams(window.location.search).get("modelo");
  const found = MODELS.find((model) => model.id === value);
  return found ? found.id : "zdog-b";
}

export function Stage() {
  const [id, setId] = useState<ModelId>(readModel);
  const current = MODELS.find((model) => model.id === id) ?? MODELS[0];
  const Model = current.Component;

  function choose(next: ModelId) {
    const url = new URL(window.location.href);
    url.searchParams.set("modelo", next);
    window.history.replaceState(null, "", url);
    setId(next);
  }

  return (
    <>
      <Model key={id} className="fixed inset-0" />
      <nav className="fixed bottom-4 left-1/2 z-10 flex max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap justify-center gap-2">
        {MODELS.map((model) => (
          <Button
            key={model.id}
            type="button"
            size="sm"
            variant={model.id === id ? "default" : "outline"}
            onClick={() => choose(model.id)}
          >
            {model.label}
          </Button>
        ))}
      </nav>
    </>
  );
}

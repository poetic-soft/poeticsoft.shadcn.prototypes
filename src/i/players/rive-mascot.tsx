import { useState } from "react";
import { RuntimeLoader } from "@rive-app/canvas";
import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
import riveWasmUrl from "@rive-app/canvas/rive.wasm?url";
import { Button } from "@prototipos/ui/components/button";

RuntimeLoader.setWasmUrl(riveWasmUrl);

/**
 * Muestra pública del runtime Rive (cdn.rive.app/animations/vehicles.riv),
 * copiada a public/rive para servirla desde Caddy.
 * State machine "bumpy": el botón dispara el trigger `bump`.
 */
const src = `${import.meta.env.BASE_URL}rive/mascot.riv`;

export default function RiveMascot() {
  const [note, setNote] = useState<string | null>(null);
  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: "bumpy",
    autoplay: true,
    onLoadError: () => setNote("No se pudo leer el archivo Rive."),
  });
  const bump = useStateMachineInput(rive, "bumpy", "bump");

  function poke() {
    if (bump) {
      bump.fire();
      setNote("bump");
      return;
    }
    setNote("sin input bump");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-48 w-full overflow-hidden rounded-md border border-border bg-muted">
        <RiveComponent className="h-full w-full" />
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" size="sm" onClick={poke}>
          Disparar estado
        </Button>
        {note ? (
          <p className="text-xs text-muted-foreground">{note}</p>
        ) : (
          <p className="text-xs text-muted-foreground">state machine bumpy</p>
        )}
      </div>
    </div>
  );
}

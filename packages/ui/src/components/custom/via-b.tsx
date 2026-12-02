/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * via-b. Carretera de luces extraída de Infinite Lights (Anemolo / Codrops, 2019).
 * https://github.com/Anemolo/Infinite-Lights
 * Mantener pulsado acelera. El color es el del efecto original.
 */
import * as React from "react";
import { cn } from "#lib/utils";
import { App } from "./infinite-lights/lights.js";
import { mountainDistortion } from "./infinite-lights/distortions.js";

const OPTIONS = {
  distortion: mountainDistortion,
  length: 400,
  roadWidth: 9,
  islandWidth: 2,
  lanesPerRoad: 3,
  fov: 90,
  fovSpeedUp: 150,
  speedUp: 2,
  carLightsFade: 0.4,
  totalSideLightSticks: 50,
  lightPairsPerRoadWay: 50,
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,
  lightStickWidth: [0.12, 0.5],
  lightStickHeight: [1.3, 1.7],
  movingAwaySpeed: [60, 80],
  movingCloserSpeed: [-120, -160],
  carLightsLength: [400 * 0.05, 400 * 0.15],
  carLightsRadius: [0.05, 0.14],
  carWidthPercentage: [0.3, 0.5],
  carShiftX: [-0.2, 0.2],
  carFloorSeparation: [0.05, 1],
  colors: {
    roadColor: 0x080808,
    islandColor: 0x0a0a0a,
    background: 0x000000,
    shoulderLines: 0x131318,
    brokenLines: 0x131318,
    leftCars: [0xff102a, 0xeb383e, 0xff102a],
    rightCars: [0xdadafa, 0xbebae3, 0x8f97e4],
    sticks: 0xdadafa,
  },
};

const ViaB = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => {
    const hostRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      const app = new App(host, OPTIONS);
      let dropped = false;
      app.loadAssets().then(() => {
        if (dropped) {
          app.dispose();
          return;
        }
        app.init();
      });
      return () => {
        dropped = true;
        app.dispose();
      };
    }, []);

    return (
      <div
        ref={(node) => {
          hostRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        aria-label="Vía de luces. Mantén pulsado para acelerar."
        className={cn(
          "relative size-full overflow-hidden bg-black touch-none [&_canvas]:block [&_canvas]:h-full [&_canvas]:w-full",
          className,
        )}
        {...props}
      />
    );
  },
);
ViaB.displayName = "ViaB";

export { ViaB };

/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * zdog-b. Mandala en Zdog (David DeSandro, MIT). https://zzz.dog
 * Cada pétalo cuelga de un Anchor girado en Z. Las capas se inclinan en X
 * y se separan en Z. El color es del modelo; el contenedor solo usa tokens.
 */
import * as React from "react";
import Zdog from "zdog";
import { cn } from "#lib/utils";

const TAU = Zdog.TAU;

const CREAM = "#f4efe4";
const GOLD = "#e2b15a";
const CORAL = "#e25b45";
const TEAL = "#2f8f86";
const INK = "#243044";
const INDIGO = "#3c4d8f";

type Parent = InstanceType<typeof Zdog.Anchor>;

function ring(parent: Parent, count: number, place: (rotor: Parent) => void) {
  for (let i = 0; i < count; i += 1) {
    const rotor = new Zdog.Anchor({
      addTo: parent,
      rotate: { z: (TAU * i) / count },
    });
    place(rotor);
  }
}

function petals(
  parent: Parent,
  count: number,
  radius: number,
  lean: number,
  diameter: number,
  color: string,
  z = 0,
) {
  ring(parent, count, (rotor) => {
    new Zdog.Ellipse({
      addTo: rotor,
      diameter,
      quarters: 2,
      closed: true,
      fill: true,
      stroke: 2,
      color,
      translate: { y: -radius, z },
      rotate: { z: -TAU / 4, x: -lean },
    });
  });
}

function addMandala(parent: Parent) {
  const body = new Zdog.Group({ addTo: parent, updateSort: true });

  new Zdog.Ellipse({
    addTo: body,
    diameter: 108,
    stroke: 3,
    color: INDIGO,
    translate: { z: -16 },
  });
  new Zdog.Ellipse({
    addTo: body,
    diameter: 92,
    stroke: 6,
    color: INK,
    fill: true,
    translate: { z: -18 },
  });

  petals(body, 16, 40, TAU / 14, 16, INDIGO, -10);
  petals(body, 12, 30, -TAU / 10, 15, TEAL, -4);

  ring(body, 12, (rotor) => {
    new Zdog.Shape({
      addTo: rotor,
      path: [{ y: -14 }, { y: -46 }],
      stroke: 2,
      color: GOLD,
    });
  });

  petals(body, 16, 44, TAU / 9, 18, CORAL, 2);
  petals(body, 8, 24, TAU / 7, 14, GOLD, 8);

  ring(body, 12, (rotor) => {
    new Zdog.Polygon({
      addTo: rotor,
      sides: 3,
      radius: 4,
      fill: true,
      stroke: 1,
      color: CREAM,
      translate: { y: -34, z: 10 },
      rotate: { x: -TAU / 16 },
    });
  });

  ring(body, 24, (rotor) => {
    new Zdog.Shape({
      addTo: rotor,
      stroke: 4,
      color: GOLD,
      translate: { y: -54, z: 6 },
    });
    new Zdog.Shape({
      addTo: rotor,
      stroke: 3,
      color: CORAL,
      translate: { y: -54, z: -12 },
    });
  });

  new Zdog.Ellipse({
    addTo: body,
    diameter: 34,
    stroke: 2,
    color: CREAM,
    translate: { z: 6 },
  });
  new Zdog.Hemisphere({
    addTo: body,
    diameter: 16,
    color: GOLD,
    stroke: 1,
    translate: { z: 8 },
  });
  new Zdog.Polygon({
    addTo: body,
    sides: 8,
    radius: 7,
    stroke: 2,
    color: CORAL,
    translate: { z: 16 },
  });
  new Zdog.Ellipse({
    addTo: body,
    diameter: 4,
    stroke: 2,
    fill: true,
    color: INK,
    translate: { z: 18 },
  });

  return body;
}

const ZdogB = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);

    React.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let spinning = !reduced;
      let frame = 0;
      let stopped = false;

      const illo = new Zdog.Illustration({
        element: canvas,
        zoom: 4,
        dragRotate: true,
        resize: true,
        onDragStart() {
          spinning = false;
        },
        onResize(width, height) {
          this.zoom = Math.max(4, Math.min(width, height) / 160);
        },
      });
      illo.rotate.x = -0.55;

      const mandala = addMandala(illo);

      const animate = () => {
        if (stopped) return;
        if (spinning) {
          illo.rotate.y += 0.008;
          mandala.rotate.z += 0.004;
        }
        illo.updateRenderGraph();
        frame = requestAnimationFrame(animate);
      };

      frame = requestAnimationFrame(animate);

      return () => {
        stopped = true;
        cancelAnimationFrame(frame);
        illo.setResize(false);
      };
    }, []);

    return (
      <div
        ref={ref}
        {...props}
        className={cn("relative size-full overflow-hidden bg-background", className)}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none"
          aria-label="Mandala Zdog. Arrastra para girarla. El giro solo se detiene al arrastrar."
        />
      </div>
    );
  },
);
ZdogB.displayName = "ZdogB";

export { ZdogB };

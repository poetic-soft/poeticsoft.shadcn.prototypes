/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * zdog-a. Primer modelo de Zdog (David DeSandro, MIT): el círculo y el cuadrado
 * de la guía, separados en Z. https://zzz.dog/getting-started
 * El color del modelo es el del ejemplo. El contenedor solo usa tokens.
 */
import * as React from "react";
import Zdog from "zdog";
import { cn } from "#lib/utils";

const ZdogA = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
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
        zoom: 6,
        dragRotate: true,
        resize: true,
        onDragStart() {
          spinning = false;
        },
        onResize(width, height) {
          this.zoom = Math.max(6, Math.min(width, height) / 70);
        },
      });

      new Zdog.Ellipse({
        addTo: illo,
        diameter: 20,
        translate: { z: 10 },
        stroke: 5,
        color: "#636",
      });

      new Zdog.Rect({
        addTo: illo,
        width: 20,
        height: 20,
        translate: { z: -10 },
        stroke: 3,
        color: "#E62",
        fill: true,
      });

      const animate = () => {
        if (stopped) return;
        if (spinning) illo.rotate.y += 0.03;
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
          aria-label="Modelo Zdog. Arrastra para girarlo. El giro solo se detiene al arrastrar."
        />
      </div>
    );
  },
);
ZdogA.displayName = "ZdogA";

export { ZdogA };

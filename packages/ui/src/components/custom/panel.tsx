/**
 * Custom (no equivalente en shadcn). `components/custom/` — fuera del catálogo CLI.
 * Fondo semántico: `bg-panel` ← `--image-panel` ← assets / tokens.
 */
import * as React from "react";
import { cn } from "#lib/utils";

const Panel = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-md border border-border bg-panel bg-cover bg-center text-panel-foreground shadow-sm",
        className,
      )}
      {...props}
    />
  ),
);
Panel.displayName = "Panel";

const PanelOverlay = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative z-10 flex h-full min-h-48 flex-col justify-end bg-gradient-to-t from-black/55 via-black/20 to-transparent p-6",
      className,
    )}
    {...props}
  />
));
PanelOverlay.displayName = "PanelOverlay";

const PanelTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentProps<"h3">
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-lg font-semibold leading-none text-panel-foreground", className)}
    {...props}
  />
));
PanelTitle.displayName = "PanelTitle";

const PanelDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentProps<"p">
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("mt-2 text-sm text-panel-foreground/85", className)}
    {...props}
  />
));
PanelDescription.displayName = "PanelDescription";

export { Panel, PanelOverlay, PanelTitle, PanelDescription };

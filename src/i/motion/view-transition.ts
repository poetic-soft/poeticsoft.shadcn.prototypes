import { flushSync } from "react-dom";

type StartViewTransition = {
  (update: () => void): { finished: Promise<void> };
  (init: { update: () => void; types?: string[] }): { finished: Promise<void> };
};

/** View Transition de una pantalla interna. Sin API o con reduced-motion, aplica ya. */
export function runViewTransition(update: () => void, types: string[]) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = document.startViewTransition as StartViewTransition | undefined;
  if (reduced || typeof start !== "function") {
    update();
    return;
  }

  const apply = () => {
    flushSync(update);
  };

  const supportsTypes = window.CSS?.supports?.(
    "selector(:active-view-transition-type(a))",
  );
  if (supportsTypes) {
    start({ update: apply, types });
    return;
  }
  start(apply);
}

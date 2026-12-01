/** Duraciones del laboratorio. Espejo de --motion-duration-* en index.css. */
export const motionPreset = {
  fast: 0.16,
  base: 0.28,
  ease: [0.2, 0.8, 0.2, 1] as [number, number, number, number],
};

export function transitionFor(
  reduced: boolean,
  speed: "fast" | "base" = "base",
) {
  if (reduced) return { duration: 0 };
  return { duration: motionPreset[speed], ease: motionPreset.ease };
}

const ORDER = ["/", "/paneles", "/celebrar"] as const;

export function routeTransitionTypes(info: {
  fromLocation?: { pathname: string };
  toLocation: { pathname: string };
}): string[] | false {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  const from = ORDER.indexOf(
    (info.fromLocation?.pathname ?? "/") as (typeof ORDER)[number],
  );
  const to = ORDER.indexOf(info.toLocation.pathname as (typeof ORDER)[number]);
  if (from < 0 || to < 0 || from === to) return ["route"];
  return ["route", to > from ? "forward" : "back"];
}

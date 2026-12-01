import { useEffect, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";

export function Score({
  value,
  from,
}: {
  value: number;
  from?: number;
}) {
  const reduced = useReducedMotion() === true;
  const spring = useSpring(from ?? value, { stiffness: 90, damping: 18 });
  const [shown, setShown] = useState(from ?? value);

  useMotionValueEvent(spring, "change", (next) => {
    setShown(Math.round(next));
  });

  useEffect(() => {
    if (reduced) return;
    spring.set(value);
  }, [reduced, spring, value]);

  return <span className="tabular-nums">{reduced ? value : shown}</span>;
}

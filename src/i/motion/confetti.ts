export type BurstKind = "xp" | "top";

function tokenColor(name: string): string | null {
  const probe = document.createElement("span");
  probe.style.color = "transparent";
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  if (!color || color === "transparent" || color === "rgba(0, 0, 0, 0)") {
    return null;
  }
  return color;
}

function tokenColors(): string[] | undefined {
  const colors = ["--chart-1", "--chart-2", "--chart-4", "--primary"]
    .map(tokenColor)
    .filter((color): color is string => color !== null);
  return colors.length > 0 ? colors : undefined;
}

/** canvas-confetti bajo demanda. Respeta prefers-reduced-motion. */
export async function burst(kind: BurstKind) {
  const mod = await import("canvas-confetti");
  const confetti = mod.default;
  const colors = tokenColors();
  const base = {
    startVelocity: 32,
    ticks: 160,
    disableForReducedMotion: true,
    ...(colors ? { colors } : {}),
  };

  if (kind === "top") {
    await Promise.all([
      confetti({
        ...base,
        particleCount: 70,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
      }),
      confetti({
        ...base,
        particleCount: 70,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
      }),
    ]);
    return;
  }

  await confetti({
    ...base,
    particleCount: 50,
    spread: 70,
    scalar: 0.85,
    origin: { y: 0.65 },
  });
}

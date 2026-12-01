export const LOCALE = "es-ES";

export const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];

export function rarityLabel(rarity: number) {
  return `${rarity}% de la cohorte`;
}

export function formatOficio(value: number) {
  return value.toLocaleString(LOCALE);
}

export function formatAwardDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(LOCALE, { day: "numeric", month: "short" });
}

export function formatEarned(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Conseguida hoy";
  return `Conseguida el ${date.toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

export function formatRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `Termina en ${hours} h ${minutes} min ${seconds} s`;
}

export function puntosHref(program: string) {
  return `/prototipo/j/p/${program}/puntos`;
}

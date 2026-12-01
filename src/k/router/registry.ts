import type { ComponentType } from "react";

export const componentRegistry: Record<
  string,
  () => Promise<{ default: ComponentType }>
> = {
  shell: () => import("../shell/PlayerShell"),
  outlet: () => import("../shell/PassThrough"),
  entrar: () => import("../screens/Entrar"),
  inicio: () => import("../screens/Inicio"),
  "actividad-hub": () => import("../screens/ActividadHub"),
  quiz: () => import("../screens/Quiz"),
  texto: () => import("../screens/Texto"),
  ranking: () => import("../screens/Ranking"),
  puntos: () => import("../screens/Puntos"),
  avisos: () => import("../screens/Avisos"),
};

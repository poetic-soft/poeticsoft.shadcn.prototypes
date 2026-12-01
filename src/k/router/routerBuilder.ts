import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
import type { AnyRoute } from "@tanstack/react-router";
import { fetchJson } from "../bootstrap/load";
import { componentRegistry } from "./registry";
import type { RawRouteNode } from "./types";

export function buildDynamicRouteTree(
  nodes: RawRouteNode[],
  parentRoute: AnyRoute,
) {
  return nodes.map((node) => {
    const load = componentRegistry[node.component ?? ""];
    if (node.component && !load) {
      throw new Error(`Componente no registrado: ${node.component}`);
    }
    if (node.path === undefined && !node.id && !node.component) {
      throw new Error("La ruta necesita path o id");
    }

    const route = createRoute({
      getParentRoute: () => parentRoute,
      ...(node.path !== undefined
        ? { path: node.path }
        : { id: node.id ?? node.component ?? "layout" }),
      component: load ? lazyRouteComponent(load) : undefined,
      loader: node.data ? () => fetchJson(node.data as string) : undefined,
    });

    if (node.children?.length) {
      route.addChildren(buildDynamicRouteTree(node.children, route));
    }

    return route;
  });
}

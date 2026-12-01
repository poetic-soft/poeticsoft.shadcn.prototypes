import type { MenuItem, RawRouteNode } from "./types";

function joinPaths(base: string, segment: string): string {
  if (segment === "/" || segment === "") return base || "/";
  const cleanBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const cleanSegment = segment.startsWith("/") ? segment : `/${segment}`;
  return `${cleanBase}${cleanSegment}` || "/";
}

/**
 * Dock a partir del mismo JSON de rutas.
 * Un nodo sin `menu` no se pinta: se promocionan los hijos que sí lo tengan.
 */
export function buildMenu(nodes: RawRouteNode[], parentPath = ""): MenuItem[] {
  return nodes
    .slice()
    .sort((a, b) => (a.menu?.order ?? 99) - (b.menu?.order ?? 99))
    .flatMap((node) => {
      const fullPath = node.path
        ? joinPaths(parentPath, node.path)
        : parentPath || "/";
      if (!node.menu) {
        return node.children ? buildMenu(node.children, fullPath) : [];
      }
      return [
        {
          fullPath,
          label: node.menu.label,
          icon: node.menu.icon,
        },
      ];
    });
}

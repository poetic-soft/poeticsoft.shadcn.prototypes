export type TreeNodeData = {
  id: string;
  label: string;
  kind: "folder" | "file";
  badge?: string;
  children?: TreeNodeData[];
};

/** Árbol de ejemplo: org → equipos → proyectos → ficheros (4 niveles). */
export const TREE: TreeNodeData = {
  id: "org",
  label: "Playmotiv",
  kind: "folder",
  badge: "org",
  children: [
    {
      id: "eng",
      label: "Engineering",
      kind: "folder",
      badge: "12",
      children: [
        {
          id: "fe",
          label: "Frontend",
          kind: "folder",
          children: [
            {
              id: "ds",
              label: "Design system",
              kind: "folder",
              children: [
                {
                  id: "ds-tokens",
                  label: "tokens.css",
                  kind: "file",
                  badge: "css",
                },
                {
                  id: "ds-button",
                  label: "button.tsx",
                  kind: "file",
                  badge: "tsx",
                },
                {
                  id: "ds-dialog",
                  label: "dialog.tsx",
                  kind: "file",
                  badge: "tsx",
                },
              ],
            },
            {
              id: "apps",
              label: "Apps",
              kind: "folder",
              children: [
                { id: "app-c", label: "app-c", kind: "file", badge: "app" },
                { id: "app-d", label: "app-d", kind: "file", badge: "app" },
                { id: "app-e", label: "app-e", kind: "file", badge: "app" },
              ],
            },
          ],
        },
        {
          id: "be",
          label: "Backend",
          kind: "folder",
          children: [
            { id: "api", label: "api.routes.ts", kind: "file", badge: "ts" },
            { id: "auth", label: "auth.service.ts", kind: "file", badge: "ts" },
          ],
        },
      ],
    },
    {
      id: "design",
      label: "Design",
      kind: "folder",
      badge: "4",
      children: [
        {
          id: "brand",
          label: "Brand",
          kind: "folder",
          children: [
            { id: "logo", label: "logo.svg", kind: "file", badge: "svg" },
            {
              id: "palette",
              label: "palette.penpot",
              kind: "file",
              badge: "penpot",
            },
          ],
        },
        {
          id: "ux",
          label: "UX research",
          kind: "folder",
          children: [
            {
              id: "interviews",
              label: "interviews.md",
              kind: "file",
              badge: "md",
            },
          ],
        },
      ],
    },
    {
      id: "ops",
      label: "Ops",
      kind: "folder",
      children: [
        { id: "caddy", label: "Caddyfile", kind: "file" },
        { id: "ci", label: "ci.yml", kind: "file", badge: "yml" },
      ],
    },
  ],
};

export function collectIds(node: TreeNodeData): string[] {
  const ids = [node.id];
  for (const child of node.children ?? []) {
    ids.push(...collectIds(child));
  }
  return ids;
}

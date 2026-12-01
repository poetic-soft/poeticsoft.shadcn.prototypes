import { useState } from "react";
import { ChevronRight, Folder, FileText, MoreHorizontal } from "lucide-react";
import { Badge } from "@prototipos/ui/components/badge";
import { Button } from "@prototipos/ui/components/button";
import { Checkbox } from "@prototipos/ui/components/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@prototipos/ui/components/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@prototipos/ui/components/dropdown-menu";
import { cn } from "@prototipos/ui/lib/utils";
import type { TreeNodeData } from "#lib/tree-data";

type TreeNodeProps = {
  node: TreeNodeData;
  depth?: number;
  selectedId: string | null;
  checked: Set<string>;
  onSelect: (id: string, path: string[]) => void;
  onToggleCheck: (id: string, checked: boolean) => void;
  path?: string[];
};

export function TreeNode({
  node,
  depth = 0,
  selectedId,
  checked,
  onSelect,
  onToggleCheck,
  path = [],
}: TreeNodeProps) {
  const hasChildren = Boolean(node.children?.length);
  const [open, setOpen] = useState(depth < 2);
  const currentPath = [...path, node.label];
  const isSelected = selectedId === node.id;
  const isChecked = checked.has(node.id);

  const row = (
    <div
      className={cn(
        "group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground",
        isSelected && "bg-accent text-accent-foreground",
      )}
      style={{ paddingLeft: `${0.5 + depth * 0.75}rem` }}
    >
      {hasChildren ? (
        <CollapsibleTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-6 shrink-0"
            aria-label={open ? "Contraer" : "Expandir"}
          >
            <ChevronRight
              className={cn(
                "size-4 transition-transform",
                open && "rotate-90",
              )}
            />
          </Button>
        </CollapsibleTrigger>
      ) : (
        <span className="size-6 shrink-0" />
      )}

      <Checkbox
        checked={isChecked}
        onCheckedChange={(v) => onToggleCheck(node.id, v === true)}
        aria-label={`Seleccionar ${node.label}`}
      />

      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
        onClick={() => onSelect(node.id, currentPath)}
      >
        {node.kind === "folder" ? (
          <Folder className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <FileText className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate font-medium">{node.label}</span>
        {node.badge ? (
          <Badge variant="secondary" className="shrink-0">
            {node.badge}
          </Badge>
        ) : null}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-6 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            aria-label={`Acciones ${node.label}`}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => onSelect(node.id, currentPath)}>
            Abrir
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => onToggleCheck(node.id, !isChecked)}
          >
            {isChecked ? "Desmarcar" : "Marcar"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>Renombrar (demo)</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  if (!hasChildren) {
    return row;
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      {row}
      <CollapsibleContent>
        <div className="flex flex-col">
          {node.children!.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              checked={checked}
              onSelect={onSelect}
              onToggleCheck={onToggleCheck}
              path={currentPath}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

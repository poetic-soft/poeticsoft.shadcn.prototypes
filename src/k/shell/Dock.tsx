import { Link } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  Home,
  LogIn,
  Star,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@prototipos/ui/lib/utils";
import type { MenuItem } from "../router/types";

const icons: Record<string, LucideIcon> = {
  "log-in": LogIn,
  home: Home,
  book: BookOpen,
  trophy: Trophy,
  star: Star,
  bell: Bell,
};

export function Dock({ items }: { items: MenuItem[] }) {
  return (
    <nav
      aria-label="Secciones"
      className="sticky bottom-0 border-t border-border bg-background"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const Icon = item.icon ? icons[item.icon] : undefined;
          return (
            <li key={item.fullPath}>
              <Link
                to={item.fullPath}
                activeOptions={{ exact: item.fullPath === "/" }}
                className="flex flex-col items-center gap-1 px-1 py-2 text-[0.65rem] text-muted-foreground"
                activeProps={{
                  className:
                    "flex flex-col items-center gap-1 px-1 py-2 text-[0.65rem] font-medium text-primary",
                }}
              >
                {Icon ? <Icon className="size-5" aria-hidden /> : null}
                <span className={cn("truncate")}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
